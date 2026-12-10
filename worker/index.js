/**
 * Cloudflare Worker — Secure Serverless API for Dynamic Personal Portfolio
 *
 * Responsibilities:
 * - Admin authentication using PBKDF2-SHA256 password verification
 * - HTTP-only, Secure, HMAC-SHA256 signed session cookies
 * - Strict CORS origin enforcement & per-IP rate limiting
 * - Server-side GitHub Contents API integration (PAT stays strictly server-side)
 * - Schema & input validation + optimistic concurrency conflict handling (SHA)
 * - Magic-byte verified image/PDF uploads & safe deletion under public/uploads/
 * - Live asset proxying so changes reflect immediately without rebuilding GitHub Pages
 */

const COOKIE_NAME = 'portfolio_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours
const DB_REPO_PATH = 'public/db.json';
const ALLOWED_CATEGORIES = new Set(['profile', 'projects', 'certificates', 'resume']);

const MAX_IMAGE_BYTES = 25 * 1024 * 1024; // 25 MB
const MAX_RESUME_BYTES = 20 * 1024 * 1024; // 20 MB
const MAX_JSON_BYTES = 512 * 1024; // 512 KB

// Per-isolate sliding-window rate limiter (works out of the box without extra bindings)
const rateBuckets = new Map();

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const corsHeaders = buildCorsHeaders(origin, env);

    // Preflight CORS
    if (request.method === 'OPTIONS') {
      if (!corsHeaders['Access-Control-Allow-Origin'] && origin) {
        return new Response('Origin not allowed', { status: 403 });
      }
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // Block cross-origin state-changing requests from untrusted origins
    if (
      origin &&
      request.method !== 'GET' &&
      request.method !== 'HEAD' &&
      !isOriginAllowed(origin, env)
    ) {
      return jsonResponse({ error: 'Origin not permitted.' }, 403, corsHeaders);
    }

    try {
      // Health check
      if (url.pathname === '/api/health' && request.method === 'GET') {
        return jsonResponse(
          {
            status: 'ok',
            timestamp: new Date().toISOString(),
            configured: Boolean(
              env.GITHUB_TOKEN && env.GITHUB_OWNER && env.GITHUB_REPO && env.SESSION_SECRET
            ),
          },
          200,
          corsHeaders
        );
      }

      // Public read of db.json
      if (url.pathname === '/api/portfolio' && request.method === 'GET') {
        return await handleGetPortfolio(env, corsHeaders);
      }

      // Public asset proxy for /api/assets/uploads/<category>/<filename>
      if (url.pathname.startsWith('/api/assets/uploads/') && request.method === 'GET') {
        return await handleGetAsset(url.pathname.slice('/api/assets'.length), env, corsHeaders);
      }

      // Auth endpoints
      if (url.pathname === '/api/auth/login' && request.method === 'POST') {
        const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
        if (!checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000)) {
          return jsonResponse(
            { error: 'Too many login attempts. Please try again later.' },
            429,
            corsHeaders
          );
        }
        return await handleLogin(request, env, corsHeaders);
      }

      if (url.pathname === '/api/auth/session' && request.method === 'GET') {
        const session = await verifySession(request, env);
        if (!session) {
          return jsonResponse({ authenticated: false }, 401, corsHeaders);
        }
        return jsonResponse(
          {
            authenticated: true,
            username: session.sub,
            expiresAt: new Date(session.exp * 1000).toISOString(),
            mode: 'production',
          },
          200,
          corsHeaders
        );
      }

      if (url.pathname === '/api/auth/logout' && request.method === 'POST') {
        const headers = new Headers(corsHeaders);
        headers.append(
          'Set-Cookie',
          `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=0`
        );
        return jsonResponse({ ok: true }, 200, headers);
      }

      // Protected admin write routes
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      if (url.pathname === '/api/portfolio' && request.method === 'PUT') {
        const session = await verifySession(request, env);
        if (!session) {
          return jsonResponse({ error: 'Unauthorized. Please log in.' }, 401, corsHeaders);
        }
        if (!checkRateLimit(`write:${ip}`, 40, 5 * 60 * 1000)) {
          return jsonResponse({ error: 'Rate limit exceeded. Slow down.' }, 429, corsHeaders);
        }
        return await handleUpdatePortfolio(request, env, corsHeaders);
      }

      if (url.pathname === '/api/upload' && request.method === 'POST') {
        const session = await verifySession(request, env);
        if (!session) {
          return jsonResponse({ error: 'Unauthorized. Please log in.' }, 401, corsHeaders);
        }
        if (!checkRateLimit(`upload:${ip}`, 30, 5 * 60 * 1000)) {
          return jsonResponse({ error: 'Upload rate limit exceeded.' }, 429, corsHeaders);
        }
        return await handleUploadFile(request, env, corsHeaders);
      }

      if (url.pathname === '/api/upload' && request.method === 'DELETE') {
        const session = await verifySession(request, env);
        if (!session) {
          return jsonResponse({ error: 'Unauthorized. Please log in.' }, 401, corsHeaders);
        }
        if (!checkRateLimit(`write:${ip}`, 40, 5 * 60 * 1000)) {
          return jsonResponse({ error: 'Rate limit exceeded.' }, 429, corsHeaders);
        }
        return await handleDeleteFile(request, env, corsHeaders);
      }

      return jsonResponse({ error: 'Not found.' }, 404, corsHeaders);
    } catch (err) {
      console.error('Worker error:', err);
      return jsonResponse(
        { error: err?.message || 'Internal server error.' },
        err?.status || 500,
        corsHeaders
      );
    }
  },
};

/* =========================================================================
 * CORS & Rate Limiting
 * ========================================================================= */

function isOriginAllowed(origin, env) {
  if (!origin) return true;
  const raw = env.ALLOWED_ORIGINS || '';
  const list = raw
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  if (list.length === 0) return false;
  return list.includes(origin.replace(/\/+$/, ''));
}

function buildCorsHeaders(origin, env) {
  const headers = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    Vary: 'Origin',
  };
  if (origin && isOriginAllowed(origin, env)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Credentials'] = 'true';
    headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type, Accept, Authorization';
  }
  return headers;
}

function checkRateLimit(key, limit, windowMs) {
  const now = Date.now();
  const entry = rateBuckets.get(key) || [];
  const fresh = entry.filter((ts) => now - ts < windowMs);
  if (fresh.length >= limit) {
    rateBuckets.set(key, fresh);
    return false;
  }
  fresh.push(now);
  rateBuckets.set(key, fresh);
  return true;
}

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  const headers = new Headers(extraHeaders);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set('Cache-Control', 'no-store');
  return new Response(JSON.stringify(payload), { status, headers });
}

/* =========================================================================
 * Authentication (PBKDF2-SHA256 + HMAC-SHA256 HttpOnly Session Cookie)
 * ========================================================================= */

async function handleLogin(request, env, corsHeaders) {
  if (!env.ADMIN_USERNAME || !env.ADMIN_PASSWORD_HASH || !env.SESSION_SECRET) {
    return jsonResponse(
      { error: 'Worker authentication secrets are not configured.' },
      500,
      corsHeaders
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400, corsHeaders);
  }

  const username = String(body?.username || '').trim();
  const password = String(body?.password || '');

  if (!username || !password) {
    return jsonResponse({ error: 'Username and password are required.' }, 400, corsHeaders);
  }

  const userOk = timingSafeEqualStr(username, env.ADMIN_USERNAME);
  const passOk = await verifyPbkdf2Password(password, env.ADMIN_PASSWORD_HASH);

  if (!userOk || !passOk) {
    return jsonResponse({ error: 'Invalid username or password.' }, 401, corsHeaders);
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + SESSION_TTL_SECONDS;
  const token = await signSession({ sub: env.ADMIN_USERNAME, iat: nowSec, exp: expSec }, env.SESSION_SECRET);

  const headers = new Headers(corsHeaders);
  headers.append(
    'Set-Cookie',
    `${COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=${SESSION_TTL_SECONDS}`
  );

  return jsonResponse(
    {
      authenticated: true,
      username: env.ADMIN_USERNAME,
      expiresAt: new Date(expSec * 1000).toISOString(),
      mode: 'production',
      token,
    },
    200,
    headers
  );
}

async function verifyPbkdf2Password(password, storedHash) {
  // Format: pbkdf2_sha256$<iterations>$<saltHex>$<hashHex>
  const parts = String(storedHash).split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;

  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 10000 || iterations > 600000) return false;

  const salt = hexToBytes(parts[2]);
  const expected = hexToBytes(parts[3]);
  if (!salt || !expected) return false;

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const derivedBuffer = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    expected.length * 8
  );

  return timingSafeEqualBytes(new Uint8Array(derivedBuffer), expected);
}

async function signSession(payload, secret) {
  const encodedPayload = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)));
  const sigBytes = await hmacSha256(encodedPayload, secret);
  return `${encodedPayload}.${base64UrlEncode(sigBytes)}`;
}

async function verifySession(request, env) {
  if (!env.SESSION_SECRET) return null;
  const cookies = parseCookies(request.headers.get('Cookie') || '');
  let rawToken = cookies[COOKIE_NAME];
  if (!rawToken) {
    const authHeader = request.headers.get('Authorization') || '';
    if (authHeader.startsWith('Bearer ')) {
      rawToken = authHeader.slice(7).trim();
    }
  }
  if (!rawToken) return null;

  const dotIdx = rawToken.indexOf('.');
  if (dotIdx <= 0) return null;
  const payloadB64 = rawToken.slice(0, dotIdx);
  const sigB64 = rawToken.slice(dotIdx + 1);

  const expectedSig = await hmacSha256(payloadB64, env.SESSION_SECRET);
  const actualSig = base64UrlDecode(sigB64);
  if (!actualSig || !timingSafeEqualBytes(actualSig, expectedSig)) return null;

  try {
    const json = new TextDecoder().decode(base64UrlDecode(payloadB64));
    const payload = JSON.parse(json);
    const nowSec = Math.floor(Date.now() / 1000);
    if (!payload?.sub || !payload?.exp || payload.exp <= nowSec) return null;
    return payload;
  } catch {
    return null;
  }
}

async function hmacSha256(data, secret) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  return new Uint8Array(sig);
}

/* =========================================================================
 * GitHub Contents API Integration
 * ========================================================================= */

function getRepoConfig(env) {
  if (!env.GITHUB_TOKEN || !env.GITHUB_OWNER || !env.GITHUB_REPO) {
    const err = new Error('GitHub repository secrets (GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO) are not configured.');
    err.status = 500;
    throw err;
  }
  return {
    owner: env.GITHUB_OWNER,
    repo: env.GITHUB_REPO,
    branch: env.GITHUB_BRANCH || 'main',
    token: env.GITHUB_TOKEN,
  };
}

async function githubFetch(path, env, init = {}) {
  const { owner, repo, token } = getRepoConfig(env);
  const url = `https://api.github.com/repos/${owner}/${repo}/${path}`;
  return fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'dynamic-portfolio-worker/1.0',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers || {}),
    },
  });
}

async function readDbFromGitHub(env) {
  const { branch } = getRepoConfig(env);
  const res = await githubFetch(
    `contents/${encodeRepoPath(DB_REPO_PATH)}?ref=${encodeURIComponent(branch)}`,
    env
  );
  if (!res.ok) {
    const msg = await res.text();
    const err = new Error(`Failed to fetch db.json from GitHub (${res.status}): ${msg}`);
    err.status = res.status === 404 ? 404 : 502;
    throw err;
  }
  const file = await res.json();
  const decodedText = new TextDecoder().decode(base64ToBytes(file.content.replace(/\s+/g, '')));
  const data = JSON.parse(decodedText);
  return { data, sha: file.sha };
}

async function handleGetPortfolio(env, corsHeaders) {
  const { data, sha } = await readDbFromGitHub(env);
  return jsonResponse({ data, sha, source: 'github' }, 200, corsHeaders);
}

async function handleUpdatePortfolio(request, env, corsHeaders) {
  const rawBody = await request.text();
  if (rawBody.length > MAX_JSON_BYTES) {
    return jsonResponse({ error: 'Portfolio payload exceeds maximum allowed size.' }, 413, corsHeaders);
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: 'Invalid JSON body.' }, 400, corsHeaders);
  }

  const validationError = validatePortfolioSchema(body?.data);
  if (validationError) {
    return jsonResponse({ error: validationError }, 400, corsHeaders);
  }

  const { branch } = getRepoConfig(env);
  let targetSha = body?.sha;
  if (!targetSha) {
    const current = await readDbFromGitHub(env);
    targetSha = current.sha;
  }

  const sanitizedData = sanitizePortfolioPayload(body.data);
  const prettyJson = `${JSON.stringify(sanitizedData, null, 2)}\n`;
  const encodedContent = bytesToBase64(new TextEncoder().encode(prettyJson));

  const commitMessage = String(body?.commitMessage || 'chore(portfolio): update db.json via Admin Panel')
    .replace(/[\r\n]+/g, ' ')
    .slice(0, 140);

  const putRes = await githubFetch(`contents/${encodeRepoPath(DB_REPO_PATH)}`, env, {
    method: 'PUT',
    body: JSON.stringify({
      message: commitMessage,
      content: encodedContent,
      sha: targetSha,
      branch,
    }),
  });

  // Optimistic concurrency conflict handling
  if (putRes.status === 409 || putRes.status === 422) {
    const latest = await readDbFromGitHub(env).catch(() => null);
    return jsonResponse(
      {
        error: 'Conflict detected: db.json was modified elsewhere. Please review the latest version and try saving again.',
        code: 'CONFLICT',
        latest,
      },
      409,
      corsHeaders
    );
  }

  if (!putRes.ok) {
    const errText = await putRes.text();
    return jsonResponse(
      { error: `GitHub API error (${putRes.status}): ${errText}` },
      502,
      corsHeaders
    );
  }

  const result = await putRes.json();
  return jsonResponse(
    {
      data: sanitizedData,
      sha: result?.content?.sha || null,
      commit: result?.commit?.sha || null,
    },
    200,
    corsHeaders
  );
}

/* =========================================================================
 * File Uploads, Deletion & Live Asset Proxy
 * ========================================================================= */

async function handleUploadFile(request, env, corsHeaders) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid upload payload.' }, 400, corsHeaders);
  }

  const category = String(body?.category || '').trim().toLowerCase();
  if (!ALLOWED_CATEGORIES.has(category)) {
    return jsonResponse({ error: 'Invalid upload category.' }, 400, corsHeaders);
  }

  const rawBase64 = String(body?.data || '').replace(/\s+/g, '');
  if (!rawBase64) {
    return jsonResponse({ error: 'Empty file content.' }, 400, corsHeaders);
  }

  const bytes = base64ToBytes(rawBase64);
  const isResume = category === 'resume';
  const maxBytes = isResume ? MAX_RESUME_BYTES : MAX_IMAGE_BYTES;
  if (bytes.length === 0 || bytes.length > maxBytes) {
    return jsonResponse(
      { error: `File exceeds size limit (${Math.round(maxBytes / (1024 * 1024))} MB max).` },
      413,
      corsHeaders
    );
  }

  const detected = detectFileTypeFromMagicBytes(bytes);
  if (!detected) {
    return jsonResponse({ error: 'Unsupported or invalid binary file format.' }, 400, corsHeaders);
  }

  if (isResume && detected.mime !== 'application/pdf') {
    return jsonResponse({ error: 'Resume uploads must be a valid PDF file.' }, 400, corsHeaders);
  }
  if (!isResume && !detected.mime.startsWith('image/')) {
    return jsonResponse({ error: 'Only JPG, PNG, WebP, or GIF images are allowed.' }, 400, corsHeaders);
  }

  const baseName = sanitizeFilename(body?.filename || category);
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const finalName = `${baseName}-${uniqueSuffix}.${detected.ext}`;
  const publicPath = `/uploads/${category}/${finalName}`;
  const repoPath = `public${publicPath}`;
  const { branch } = getRepoConfig(env);

  const putRes = await githubFetch(`contents/${encodeRepoPath(repoPath)}`, env, {
    method: 'PUT',
    body: JSON.stringify({
      message: `chore(assets): upload ${publicPath}`,
      content: rawBase64,
      branch,
    }),
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    return jsonResponse(
      { error: `Failed to store file on GitHub (${putRes.status}): ${errText}` },
      502,
      corsHeaders
    );
  }

  const result = await putRes.json();
  return jsonResponse(
    {
      path: publicPath,
      mimeType: detected.mime,
      size: bytes.length,
      sha: result?.content?.sha || null,
    },
    201,
    corsHeaders
  );
}

async function handleDeleteFile(request, env, corsHeaders) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid request body.' }, 400, corsHeaders);
  }

  const safePath = validateUploadAssetPath(body?.path);
  if (!safePath) {
    return jsonResponse({ error: 'Invalid or unauthorized asset path.' }, 400, corsHeaders);
  }

  const repoPath = `public${safePath}`;
  const { branch } = getRepoConfig(env);

  // Fetch existing file SHA first
  const metaRes = await githubFetch(
    `contents/${encodeRepoPath(repoPath)}?ref=${encodeURIComponent(branch)}`,
    env
  );
  if (metaRes.status === 404) {
    return jsonResponse({ ok: true, alreadyDeleted: true }, 200, corsHeaders);
  }
  if (!metaRes.ok) {
    return jsonResponse({ error: 'Unable to locate asset on GitHub.' }, 502, corsHeaders);
  }
  const meta = await metaRes.json();

  const delRes = await githubFetch(`contents/${encodeRepoPath(repoPath)}`, env, {
    method: 'DELETE',
    body: JSON.stringify({
      message: `chore(assets): remove ${safePath}`,
      sha: meta.sha,
      branch,
    }),
  });

  if (!delRes.ok) {
    return jsonResponse({ error: 'Failed to delete asset from GitHub.' }, 502, corsHeaders);
  }

  return jsonResponse({ ok: true, deleted: safePath }, 200, corsHeaders);
}

async function handleGetAsset(assetPath, env, corsHeaders) {
  const safePath = validateUploadAssetPath(assetPath);
  if (!safePath) {
    return jsonResponse({ error: 'Invalid asset path.' }, 400, corsHeaders);
  }

  const { branch } = getRepoConfig(env);
  const repoPath = `public${safePath}`;

  const res = await githubFetch(
    `contents/${encodeRepoPath(repoPath)}?ref=${encodeURIComponent(branch)}`,
    env,
    {
      headers: { Accept: 'application/vnd.github.raw+json' },
    }
  );

  if (res.status === 404) {
    return new Response('Asset not found', { status: 404, headers: corsHeaders });
  }
  if (!res.ok) {
    return new Response('Upstream error', { status: 502, headers: corsHeaders });
  }

  const headers = new Headers(corsHeaders);
  headers.set('Content-Type', guessMimeFromExt(safePath));
  headers.set('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
  headers.set('Content-Disposition', 'inline');
  return new Response(res.body, { status: 200, headers });
}

/* =========================================================================
 * Validation & Utilities
 * ========================================================================= */

function validatePortfolioSchema(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return 'Portfolio data must be a JSON object.';
  }
  const forbiddenKeys = ['password', 'passwordHash', 'githubToken', 'secret', 'apiKey'];
  const serializedKeys = JSON.stringify(data).toLowerCase();
  for (const key of forbiddenKeys) {
    if (serializedKeys.includes(`"${key.toLowerCase()}"`)) {
      return `Disallowed sensitive field detected: ${key}`;
    }
  }
  if (!data.personalInfo || typeof data.personalInfo !== 'object') {
    return 'personalInfo object is required.';
  }
  if (!String(data.personalInfo.name || '').trim()) {
    return 'personalInfo.name is required.';
  }
  const arrayKeys = ['skills', 'experience', 'projects', 'education', 'certifications', 'socialLinks'];
  for (const key of arrayKeys) {
    if (!Array.isArray(data[key])) {
      return `${key} must be an array.`;
    }
    if (data[key].length > 200) {
      return `${key} exceeds maximum item count (200).`;
    }
  }
  return null;
}

function sanitizeUrl(value) {
  const str = String(value || '').trim();
  if (!str) return '';
  if (str.startsWith('/uploads/') || str.startsWith('./uploads/')) return str;
  if (str.startsWith('mailto:') || str.startsWith('tel:')) return str;
  try {
    const parsed = new URL(str);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return str;
  } catch {
    return '';
  }
  return '';
}

function sanitizePortfolioPayload(data) {
  const p = data.personalInfo || {};
  return {
    meta: {
      version: Number(data?.meta?.version) || 1,
      updatedAt: new Date().toISOString(),
    },
    personalInfo: {
      name: String(p.name || '').trim().slice(0, 120),
      designation: String(p.designation || '').trim().slice(0, 140),
      tagline: String(p.tagline || '').trim().slice(0, 260),
      availability: String(p.availability || '').trim().slice(0, 140),
      email: String(p.email || '').trim().slice(0, 160),
      phone: String(p.phone || '').trim().slice(0, 60),
      location: String(p.location || '').trim().slice(0, 120),
      profileImage: sanitizeUrl(p.profileImage),
      resume: sanitizeUrl(p.resume),
      about: String(p.about || '').trim().slice(0, 4000),
    },
    skills: data.skills.map((s, idx) => ({
      id: Number(s.id) || idx + 1,
      name: String(s.name || '').trim().slice(0, 100),
      category: String(s.category || 'Technical').trim().slice(0, 60),
      level: Math.max(0, Math.min(100, Math.round(Number(s.level) || 0))),
    })),
    experience: data.experience.map((e, idx) => ({
      id: Number(e.id) || idx + 1,
      company: String(e.company || '').trim().slice(0, 140),
      position: String(e.position || '').trim().slice(0, 140),
      location: String(e.location || '').trim().slice(0, 120),
      startDate: String(e.startDate || '').trim().slice(0, 40),
      endDate: String(e.endDate || '').trim().slice(0, 40),
      description: String(e.description || '').trim().slice(0, 3000),
    })),
    projects: data.projects.map((pr, idx) => ({
      id: Number(pr.id) || idx + 1,
      title: String(pr.title || '').trim().slice(0, 140),
      description: String(pr.description || '').trim().slice(0, 2500),
      image: sanitizeUrl(pr.image),
      tags: Array.isArray(pr.tags)
        ? pr.tags.map((t) => String(t).trim().slice(0, 40)).filter(Boolean).slice(0, 15)
        : [],
      liveUrl: sanitizeUrl(pr.liveUrl),
      githubUrl: sanitizeUrl(pr.githubUrl),
      featured: Boolean(pr.featured),
    })),
    education: data.education.map((ed, idx) => ({
      id: Number(ed.id) || idx + 1,
      institution: String(ed.institution || '').trim().slice(0, 160),
      degree: String(ed.degree || '').trim().slice(0, 140),
      field: String(ed.field || '').trim().slice(0, 140),
      startDate: String(ed.startDate || '').trim().slice(0, 40),
      endDate: String(ed.endDate || '').trim().slice(0, 40),
      grade: String(ed.grade || '').trim().slice(0, 60),
      description: String(ed.description || '').trim().slice(0, 1500),
    })),
    certifications: data.certifications.map((c, idx) => ({
      id: Number(c.id) || idx + 1,
      title: String(c.title || '').trim().slice(0, 160),
      issuer: String(c.issuer || '').trim().slice(0, 140),
      issueDate: String(c.issueDate || '').trim().slice(0, 40),
      expiryDate: String(c.expiryDate || '').trim().slice(0, 40),
      credentialId: String(c.credentialId || '').trim().slice(0, 100),
      credentialUrl: sanitizeUrl(c.credentialUrl),
      image: sanitizeUrl(c.image),
    })),
    socialLinks: data.socialLinks.map((l, idx) => ({
      id: Number(l.id) || idx + 1,
      platform: String(l.platform || 'Website').trim().slice(0, 60),
      label: String(l.label || l.platform || 'Link').trim().slice(0, 60),
      url: sanitizeUrl(l.url),
    })),
  };
}

function validateUploadAssetPath(pathValue) {
  const str = String(pathValue || '').trim();
  const match = /^\/uploads\/(profile|projects|certificates|resume)\/([a-zA-Z0-9._-]+)$/.exec(str);
  if (!match || match[2].includes('..')) return null;
  return `/uploads/${match[1]}/${match[2]}`;
}

function detectFileTypeFromMagicBytes(bytes) {
  if (bytes.length < 12) return null;
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return { mime: 'image/png', ext: 'png' };
  }
  // GIF: GIF87a / GIF89a
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
    return { mime: 'image/gif', ext: 'gif' };
  }
  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  // PDF: %PDF-
  if (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return { mime: 'application/pdf', ext: 'pdf' };
  }
  return null;
}

function sanitizeFilename(name) {
  const withoutExt = String(name).replace(/\.[^/.]+$/, '');
  const slug = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return slug || 'asset';
}

function guessMimeFromExt(filePath) {
  const lower = filePath.toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.pdf')) return 'application/pdf';
  return 'application/octet-stream';
}

function encodeRepoPath(repoPath) {
  return repoPath
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

function parseCookies(cookieHeader) {
  const out = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    out[key] = val;
  }
  return out;
}

function timingSafeEqualStr(a, b) {
  const ab = new TextEncoder().encode(String(a));
  const bb = new TextEncoder().encode(String(b));
  return timingSafeEqualBytes(ab, bb);
}

function timingSafeEqualBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function hexToBytes(hex) {
  if (typeof hex !== 'string' || hex.length % 2 !== 0) return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    const byte = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    if (Number.isNaN(byte)) return null;
    bytes[i] = byte;
  }
  return bytes;
}

function bytesToBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function base64UrlEncode(bytes) {
  return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlDecode(str) {
  try {
    const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
    return base64ToBytes(padded);
  } catch {
    return null;
  }
}
