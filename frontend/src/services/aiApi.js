import { API_ORIGIN } from './config';
import { tokenStorage } from './authApi';

const AI_BASE_URL = `${API_ORIGIN}/ai`;

export const routeDraftApi = {
  async generate(prompt) {
    const token = tokenStorage.getToken();
    const res = await fetch(`${AI_BASE_URL}/route-draft`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ prompt }),
    });

    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      throw new Error('Silakan login untuk menggunakan generator rute AI.');
    }
    if (!res.ok) {
      const message = Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message || `Gagal membuat draf rute (HTTP ${res.status})`;
      throw new Error(message);
    }

    return data;
  },
};

export const aiChatApi = {
  async send(question, history = []) {
    const token = tokenStorage.getToken();
    const res = await fetch(`${AI_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ question, history }),
    });

    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      throw new Error('Silakan login untuk menggunakan chat AI.');
    }
    if (!res.ok) {
      const message = Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message || `Gagal mengirim pesan (HTTP ${res.status})`;
      throw new Error(message);
    }

    return data;
  },
};
