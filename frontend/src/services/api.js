import { API_ORIGIN } from './config';

// ========================================================
// PEDALRAYA API CLIENT SERVICE (NestJS Backend Integration)
// ========================================================
const API_BASE_URL = `${API_ORIGIN}/routes`;
const TOKEN_KEY = 'pedalraya_access_token';

/**
 * Mengambil token JWT dari localStorage.
 * Token dipasang pada header "Authorization: Bearer <token>"
 * untuk mengakses endpoint privat (POST/PATCH/DELETE /routes).
 */
function authHeader() {
  const token = localStorage.getItem(TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const routeApi = {
  /**
   * Cek apakah backend NestJS sedang aktif
   */
  async checkHealth() {
    try {
      const res = await fetch(API_BASE_URL, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  /**
   * GET /routes - Mengambil seluruh data rute dari backend (PUBLIK)
   */
  async getRoutes(params = {}) {
    const query = new URLSearchParams();
    if (params.kategori && params.kategori !== 'all') query.append('kategori', params.kategori);
    if (params.kesulitan && params.kesulitan !== 'all') query.append('kesulitan', params.kesulitan);
    if (params.search) query.append('search', params.search);

    const url = `${API_BASE_URL}${query.toString() ? `?${query.toString()}` : ''}`;
    const res = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Gagal mengambil rute (HTTP ${res.status})`);
    }

    return await res.json();
  },

  /**
   * GET /routes/stats - Mengambil statistik rute dari PostgreSQL via Prisma (PUBLIK)
   */
  async getStats() {
    const res = await fetch(`${API_BASE_URL}/stats`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Gagal mengambil statistik (HTTP ${res.status})`);
    }

    return await res.json();
  },

  /**
   * GET /routes/:id - Mengambil satu rute berdasarkan ID (PUBLIK)
   */
  async getRouteById(id) {
    const res = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Rute tidak ditemukan (HTTP ${res.status})`);
    }

    return await res.json();
  },

  /**
   * POST /routes - Menambahkan rute baru ke backend (PRIVAT)
   * Header: Authorization: Bearer <token>
   */
  async createRoute(routeData) {
    const res = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...authHeader(),
      },
      body: JSON.stringify(routeData),
    });

    const data = await res.json().catch(() => ({}));

    if (res.status === 401) {
      throw new Error('Sesi login berakhir / token tidak valid. Silakan login ulang.');
    }

    if (!res.ok) {
      // Jika pesan error array (dari ValidationPipe) gabungkan jadi satu kalimat
      const message = Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message || `Gagal menambah rute (HTTP ${res.status})`;
      throw new Error(message);
    }

    return data;
  },

  /**
   * PATCH /routes/:id - Memperbarui sebagian data rute di backend (PRIVAT)
   * Header: Authorization: Bearer <token>
   */
  async updateRoute(id, updateData) {
    const res = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...authHeader(),
      },
      body: JSON.stringify(updateData),
    });

    const data = await res.json().catch(() => ({}));

    if (res.status === 401) {
      throw new Error('Sesi login berakhir / token tidak valid. Silakan login ulang.');
    }

    if (!res.ok) {
      const message = Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message || `Gagal memperbarui rute (HTTP ${res.status})`;
      throw new Error(message);
    }

    return data;
  },

  /**
   * DELETE /routes/:id - Menghapus rute dari backend (PRIVAT)
   * Header: Authorization: Bearer <token>
   */
  async deleteRoute(id) {
    const res = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'DELETE',
      headers: { Accept: 'application/json', ...authHeader() },
    });

    const data = await res.json().catch(() => ({}));

    if (res.status === 401) {
      throw new Error('Sesi login berakhir / token tidak valid. Silakan login ulang.');
    }

    if (!res.ok) {
      throw new Error(data.message || `Gagal menghapus rute (HTTP ${res.status})`);
    }

    return data;
  },
};
