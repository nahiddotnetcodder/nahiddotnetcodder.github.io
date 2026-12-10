/**
 * Local Development API Plugin for Vite (`npm run dev` ONLY — never bundled in production).
 *
 * Mirrors the exact Cloudflare Worker API contract so you can log into the Admin Panel,
 * edit `public/db.json`, upload/delete images & PDFs in `public/uploads/`, and test
 * optimistic conflict detection completely offline before deploying to Cloudflare Workers.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const COOKIE_NAME = 'portfolio_admin_session';
const SESSION_TTL_SEC = 60 * 60 * 8;
const ALLOWED_CATEGORIES = new Set(['profile', 'projects', 'certificates', 'resume']);
const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
const MAX_RESUME_BYTES = 20 * 1024 * 1024;

export function localApiPlugin() {
  const rateBuckets = new Map();

  return {
    name: 'portfolio-local-api',
    configureServer(server) {
      const rootDir = server.config.root;
      const publicDir = path.join(rootDir, 'public');
      const dbPath = path.join(publicDir, 'db.json');

      const adminUser = process.env.LOCAL_ADMIN_USERNAME || 'admin';
      const adminPass = process.env.LOCAL_ADMIN_PASSWORD || 'admin123';
      const sessionSecret = process.env.LOCAL_SESSION_SECRET || 'local-dev-session-secret-change-me';
      const usingDefaultCredentials =
        !process.env.LOCAL_ADMIN_PASSWORD && adminPass === 'admin123';

      server.middlewares.use(async (req, res, next) => {
        const urlObj = new URL(req.url, 'http://localhost');
        if (!urlObj.pathname.startsWith('/api/')) {
          return next();
        }

        try {
          // Health
          if (urlObj.pathname === '/api/health' && req.method === 'GET') {
            return sendJson(res, 200, { status: 'ok', mode: 'local-dev' });
          }

          // GET /api/portfolio
          if (urlObj.pathname === '/api/portfolio' && req.method === 'GET') {
            const { data, sha } = await readLocalDb(dbPath);
            return sendJson(res, 200, { data, sha, source: 'local-dev' });
          }

          // POST /api/auth/login
          if (urlObj.pathname === '/api/auth/login' && req.method === 'POST') {
            if (!checkRate(rateBuckets, 'local-login', 20, 15 * 60 * 1000)) {
              return sendJson(res, 429, { error: 'Too many login attempts.' });
            }
            const body = await readJsonBody(req);
            const username = String(body?.username || '').trim();
            const password = String(body?.password || '');

            if (!safeEqual(username, adminUser) || !safeEqual(password, adminPass)) {
              return sendJson(res, 401, { error: 'Invalid username or password.' });
            }

            const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
            const token = signLocalToken({ sub: adminUser, exp }, sessionSecret);
            res.setHeader(
              'Set-Cookie',
              `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SEC}`
            );
            return sendJson(res, 200, {
              authenticated: true,
              username: adminUser,
              expiresAt: new Date(exp * 1000).toISOString(),
              mode: 'local-dev',
              usingDefaultCredentials,
            });
          }

          // GET /api/auth/session
          if (urlObj.pathname === '/api/auth/session' && req.method === 'GET') {
            const session = verifyLocalSession(req, sessionSecret);
            if (!session) {
              return sendJson(res, 401, { authenticated: false });
            }
            return sendJson(res, 200, {
              authenticated: true,
              username: session.sub,
              expiresAt: new Date(session.exp * 1000).toISOString(),
              mode: 'local-dev',
              usingDefaultCredentials,
            });
          }

          // POST /api/auth/logout
          if (urlObj.pathname === '/api/auth/logout' && req.method === 'POST') {
            res.setHeader('Set-Cookie', `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
            return sendJson(res, 200, { ok: true });
          }

          // Protected routes below
          const session = verifyLocalSession(req, sessionSecret);
          if (!session) {
            return sendJson(res, 401, { error: 'Unauthorized. Please log in.' });
          }

          // PUT /api/portfolio
          if (urlObj.pathname === '/api/portfolio' && req.method === 'PUT') {
            const body = await readJsonBody(req);
            const current = await readLocalDb(dbPath);
            if (body?.sha && body.sha !== current.sha) {
              return sendJson(res, 409, {
                error: 'Conflict detected: db.json was modified in another session.',
                code: 'CONFLICT',
                latest: current,
              });
            }

            const updated = {
              ...body.data,
              meta: {
                version: Number(body?.data?.meta?.version) || (current.data?.meta?.version || 0) + 1,
                updatedAt: new Date().toISOString(),
              },
            };

            const serialized = `${JSON.stringify(updated, null, 2)}\n`;
            await fs.writeFile(dbPath, serialized, 'utf8');
            const newSha = sha256(serialized);
            return sendJson(res, 200, { data: updated, sha: newSha });
          }

          // POST /api/upload
          if (urlObj.pathname === '/api/upload' && req.method === 'POST') {
            const body = await readJsonBody(req, 40 * 1024 * 1024);
            const category = String(body?.category || '').trim().toLowerCase();
            if (!ALLOWED_CATEGORIES.has(category)) {
              return sendJson(res, 400, { error: 'Invalid upload category.' });
            }

            const buffer = Buffer.from(String(body?.data || ''), 'base64');
            const isResume = category === 'resume';
            const maxBytes = isResume ? MAX_RESUME_BYTES : MAX_IMAGE_BYTES;
            if (!buffer.length || buffer.length > maxBytes) {
              return sendJson(res, 413, {
                error: `File exceeds size limit (${Math.round(maxBytes / (1024 * 1024))} MB max).`,
              });
            }

            const detected = detectMagic(buffer);
            if (!detected) {
              return sendJson(res, 400, { error: 'Unsupported or invalid binary file format.' });
            }
            if (isResume && detected.mime !== 'application/pdf') {
              return sendJson(res, 400, { error: 'Resume uploads must be a valid PDF.' });
            }
            if (!isResume && !detected.mime.startsWith('image/')) {
              return sendJson(res, 400, { error: 'Only JPG, PNG, WebP, or GIF images are allowed.' });
            }

            const slug = String(body?.filename || category)
              .replace(/\.[^/.]+$/, '')
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-+|-+$/g, '')
              .slice(0, 40) || 'asset';

            const fileName = `${slug}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.${detected.ext}`;
            const targetDir = path.join(publicDir, 'uploads', category);
            await fs.mkdir(targetDir, { recursive: true });
            await fs.writeFile(path.join(targetDir, fileName), buffer);

            return sendJson(res, 201, {
              path: `/uploads/${category}/${fileName}`,
              mimeType: detected.mime,
              size: buffer.length,
            });
          }

          // DELETE /api/upload
          if (urlObj.pathname === '/api/upload' && req.method === 'DELETE') {
            const body = await readJsonBody(req);
            const rawPath = String(body?.path || '').trim();
            const match = /^\/uploads\/(profile|projects|certificates|resume)\/([a-zA-Z0-9._-]+)$/.exec(
              rawPath
            );
            if (!match || match[2].includes('..')) {
              return sendJson(res, 400, { error: 'Invalid asset path.' });
            }
            const fullPath = path.join(publicDir, 'uploads', match[1], match[2]);
            await fs.unlink(fullPath).catch(() => {});
            return sendJson(res, 200, { ok: true, deleted: rawPath });
          }

          return sendJson(res, 404, { error: 'API route not found.' });
        } catch (err) {
          return sendJson(res, 500, { error: err?.message || 'Local API error.' });
        }
      });
    },
  };
}

async function readLocalDb(dbPath) {
  const raw = await fs.readFile(dbPath, 'utf8');
  return { data: JSON.parse(raw), sha: sha256(raw) };
}

function sha256(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function readJsonBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Request payload too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('Invalid JSON payload.'));
      }
    });
    req.on('error', reject);
  });
}

function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

function signLocalToken(payload, secret) {
  const b64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(b64).digest('base64url');
  return `${b64}.${sig}`;
}

function verifyLocalSession(req, secret) {
  const cookies = parseCookies(req.headers.cookie || '');
  const token = cookies[COOKIE_NAME];
  if (!token || !token.includes('.')) return null;
  const [b64, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', secret).update(b64).digest('base64url');
  if (!safeEqual(sig, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
    if (!parsed?.exp || parsed.exp <= Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function safeEqual(a, b) {
  const ab = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

function checkRate(buckets, key, limit, windowMs) {
  const now = Date.now();
  const list = (buckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (list.length >= limit) {
    buckets.set(key, list);
    return false;
  }
  list.push(now);
  buckets.set(key, list);
  return true;
}

function detectMagic(bytes) {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { mime: 'image/jpeg', ext: 'jpg' };
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return { mime: 'image/png', ext: 'png' };
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) return { mime: 'image/gif', ext: 'gif' };
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) return { mime: 'image/webp', ext: 'webp' };
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d) {
    return { mime: 'application/pdf', ext: 'pdf' };
  }
  return null;
}
