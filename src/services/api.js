import { getApiBaseUrl, isWorkerConfigured, normalizePortfolioData } from './githubService';

export class ApiError extends Error {
  constructor(message, { status = 500, code = 'API_ERROR', details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const SESSION_TOKEN_KEY = 'portfolio_admin_token';

function getStoredToken() {
  try {
    return window.sessionStorage.getItem(SESSION_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function setStoredToken(token) {
  try {
    if (token) window.sessionStorage.setItem(SESSION_TOKEN_KEY, token);
    else window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
  } catch {
    // Ignore storage restriction
  }
}

async function apiRequest(path, options = {}) {
  if (!isWorkerConfigured()) {
    throw new ApiError(
      'Admin API is not configured. Set VITE_API_BASE_URL to your deployed Cloudflare Worker URL.',
      { status: 503, code: 'API_NOT_CONFIGURED' }
    );
  }

  const base = getApiBaseUrl();
  const url = `${base}${path}`;
  const storedToken = getStoredToken();

  const headers = {
    Accept: 'application/json',
    ...(storedToken ? { Authorization: `Bearer ${storedToken}` } : {}),
    ...(options.body && !(options.body instanceof FormData)
      ? { 'Content-Type': 'application/json' }
      : {}),
    ...(options.headers || {}),
  };

  let res;
  try {
    res = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError(
      'Unable to reach the Admin API server. Verify your network connection and Worker URL.',
      { status: 0, code: 'NETWORK_ERROR' }
    );
  }

  let body = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    body = await res.json().catch(() => null);
  } else {
    const text = await res.text().catch(() => '');
    body = text ? { error: text } : null;
  }

  if (!res.ok) {
    throw new ApiError(body?.error || `Request failed with status ${res.status}`, {
      status: res.status,
      code: body?.code || (res.status === 409 ? 'CONFLICT' : 'REQUEST_FAILED'),
      details: body,
    });
  }

  return body;
}

export const authApi = {
  async login({ username, password }) {
    const res = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (res?.token) setStoredToken(res.token);
    return res;
  },

  async getSession() {
    try {
      return await apiRequest('/api/auth/session', { method: 'GET' });
    } catch (err) {
      if (err?.status === 401) setStoredToken('');
      throw err;
    }
  },

  async logout() {
    try {
      return await apiRequest('/api/auth/logout', { method: 'POST' });
    } finally {
      setStoredToken('');
    }
  },
};

export const portfolioApi = {
  async fetchLatest() {
    const res = await apiRequest(`/api/portfolio?t=${Date.now()}`, { method: 'GET' });
    return {
      data: normalizePortfolioData(res.data),
      sha: res.sha || null,
      source: res.source || 'api',
    };
  },

  async savePortfolio({ data, sha, commitMessage }) {
    const res = await apiRequest('/api/portfolio', {
      method: 'PUT',
      body: JSON.stringify({
        data: {
          ...data,
          meta: {
            version: (data?.meta?.version || 0) + 1,
            updatedAt: new Date().toISOString(),
          },
        },
        sha,
        commitMessage: commitMessage || 'chore(portfolio): update db.json via Admin Panel',
      }),
    });
    return {
      data: normalizePortfolioData(res.data),
      sha: res.sha || null,
    };
  },

  async uploadFile({ file, category }) {
    const base64 = await fileToBase64(file);
    return apiRequest('/api/upload', {
      method: 'POST',
      body: JSON.stringify({
        category,
        filename: file.name,
        mimeType: file.type,
        data: base64,
      }),
    });
  },

  async deleteFile(filePath) {
    return apiRequest('/api/upload', {
      method: 'DELETE',
      body: JSON.stringify({ path: filePath }),
    });
  },
};

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}
