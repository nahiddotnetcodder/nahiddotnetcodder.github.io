/**
 * Public data & asset resolution helpers.
 *
 * Security note:
 * This module NEVER accesses or stores any GitHub Personal Access Token.
 * All authenticated writes go exclusively through the serverless API
 * (Cloudflare Worker in production, or local dev middleware during `npm run dev`).
 */

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const GITHUB_REPO = (import.meta.env.VITE_GITHUB_REPO || '').trim();
const GITHUB_BRANCH = (import.meta.env.VITE_GITHUB_BRANCH || 'main').trim();

export function getApiBaseUrl() {
  return API_BASE;
}

export function isWorkerConfigured() {
  return Boolean(API_BASE) || Boolean(import.meta.env.DEV);
}

/**
 * Resolves a stored asset path (e.g. "/uploads/profile/photo.jpg")
 * so newly uploaded files are immediately visible without waiting for
 * a GitHub Pages rebuild.
 */
export function resolveAssetUrl(assetPath) {
  if (!assetPath) return '';
  const trimmed = String(assetPath).trim();
  if (!trimmed) return '';

  // Already an absolute URL or data/blob preview URL
  if (/^(https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }

  // Normalize leading slash
  const normalized = trimmed.replace(/^\.\//, '/').replace(/^([^/])/, '/$1');

  // Local Vite dev server serves public/ directly with zero caching lag
  if (import.meta.env.DEV) {
    return normalized;
  }

  // If Worker API is configured, proxy through Worker /api/assets/* so
  // both public and private GitHub repos serve newly uploaded assets instantly.
  if (API_BASE && normalized.startsWith('/uploads/')) {
    return `${API_BASE}/api/assets${normalized}`;
  }

  // If a public GitHub repo is configured without Worker, use raw.githubusercontent.com
  if (GITHUB_REPO && normalized.startsWith('/uploads/')) {
    return `https://raw.githubusercontent.com/${GITHUB_REPO}/${GITHUB_BRANCH}/public${normalized}`;
  }

  // Fallback to relative static asset on GitHub Pages
  return `.${normalized}`;
}

/**
 * Fetches the latest public portfolio JSON using a resilient priority order:
 * 1. Serverless API (`GET /api/portfolio`) — always live with SHA for admin saves
 * 2. GitHub Raw (`raw.githubusercontent.com/.../public/db.json`) — live without Pages rebuild
 * 3. Static `./db.json` bundled with GitHub Pages — zero-dependency fallback
 */
export async function fetchPublicPortfolio() {
  const cacheBust = `t=${Date.now()}`;

  // 1. Try API endpoint (Cloudflare Worker in prod, or Vite local dev middleware in dev)
  if (isWorkerConfigured()) {
    try {
      const res = await fetch(`${API_BASE}/api/portfolio?${cacheBust}`, {
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        const payload = await res.json();
        if (payload && payload.data) {
          return {
            data: normalizePortfolioData(payload.data),
            sha: payload.sha || null,
            source: payload.source || (API_BASE ? 'worker' : 'local-dev'),
          };
        }
      }
    } catch {
      // Fall through cleanly to public fallbacks
    }
  }

  // 2. Try GitHub raw URL if configured
  if (GITHUB_REPO) {
    try {
      const rawUrl = `https://raw.githubusercontent.com/${GITHUB_REPO}/${GITHUB_BRANCH}/public/db.json?${cacheBust}`;
      const res = await fetch(rawUrl, { headers: { Accept: 'application/json' } });
      if (res.ok) {
        const data = await res.json();
        return {
          data: normalizePortfolioData(data),
          sha: null,
          source: 'github-raw',
        };
      }
    } catch {
      // Fall through to bundled db.json
    }
  }

  // 3. Static bundled public/db.json
  const staticRes = await fetch(`./db.json?${cacheBust}`, {
    headers: { Accept: 'application/json' },
  });
  if (!staticRes.ok) {
    throw new Error(`Failed to load portfolio data (HTTP ${staticRes.status})`);
  }
  const staticData = await staticRes.json();
  return {
    data: normalizePortfolioData(staticData),
    sha: null,
    source: 'static',
  };
}

export function normalizePortfolioData(raw = {}) {
  return {
    meta: {
      version: raw?.meta?.version ?? 1,
      updatedAt: raw?.meta?.updatedAt || new Date().toISOString(),
    },
    personalInfo: {
      name: raw?.personalInfo?.name || '',
      designation: raw?.personalInfo?.designation || '',
      tagline: raw?.personalInfo?.tagline || '',
      availability: raw?.personalInfo?.availability || '',
      email: raw?.personalInfo?.email || '',
      phone: raw?.personalInfo?.phone || '',
      location: raw?.personalInfo?.location || '',
      profileImage: raw?.personalInfo?.profileImage || '',
      resume: raw?.personalInfo?.resume || '',
      about: raw?.personalInfo?.about || '',
    },
    skills: Array.isArray(raw?.skills) ? raw.skills : [],
    experience: Array.isArray(raw?.experience) ? raw.experience : [],
    projects: Array.isArray(raw?.projects) ? raw.projects : [],
    education: Array.isArray(raw?.education) ? raw.education : [],
    certifications: Array.isArray(raw?.certifications) ? raw.certifications : [],
    socialLinks: Array.isArray(raw?.socialLinks) ? raw.socialLinks : [],
  };
}
