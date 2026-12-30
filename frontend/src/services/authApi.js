import { API_ORIGIN } from './config';

// ========================================================
// PEDALRAYA AUTH API CLIENT (JWT Auth)
// ========================================================
// Token disimpan di localStorage lalu dikirim sebagai
// header "Authorization: Bearer <token>" pada request privat.
// ========================================================

const AUTH_BASE_URL = `${API_ORIGIN}/auth`;
const TOKEN_KEY = 'pedalraya_access_token';
const USER_KEY = 'pedalraya_user';

export const tokenStorage = {
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },
  getUser() {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  },
  save(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

export const authApi = {
  /**
   * POST /auth/register - registrasi user baru
   */
  async register({ nama, email, password }) {
    const res = await fetch(`${AUTH_BASE_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ nama, email, password }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const message = Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message || `Registrasi gagal (HTTP ${res.status})`;
      throw new Error(message);
    }

    return data;
  },

  /**
   * POST /auth/login - login dan terima accessToken (JWT)
   */
  async login({ email, password }) {
    const res = await fetch(`${AUTH_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const message = Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message || `Login gagal (HTTP ${res.status})`;
      throw new Error(message);
    }

    // Simpan token JWT ke localStorage untuk request berikutnya
    tokenStorage.save(data.accessToken, data.user);
    return data;
  },

  /**
   * GET /auth/profile - profil user (endpoint privat)
   * Mengirim header: Authorization: Bearer <token>
   */
  async getProfile() {
    const token = tokenStorage.getToken();
    const res = await fetch(`${AUTH_BASE_URL}/profile`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.message || `Gagal mengambil profil (HTTP ${res.status})`);
    }

    return data;
  },

  logout() {
    tokenStorage.clear();
  },
};
