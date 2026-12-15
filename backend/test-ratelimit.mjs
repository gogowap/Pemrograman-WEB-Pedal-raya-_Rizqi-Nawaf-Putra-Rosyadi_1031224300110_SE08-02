// Uji rate limiting pada endpoint login (maks 5 request / 60 detik)
const BASE = 'http://localhost:3000';

async function run() {
  for (let i = 1; i <= 7; i++) {
    const res = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'rizqi@pedalraya.com',
        password: 'password-salah',
      }),
    });
    const body = await res.json().catch(() => ({}));
    console.log(
      `Percobaan ${i} -> HTTP ${res.status}`,
      res.status === 429 ? '(RATE LIMITED: Too Many Requests)' : `(${body.message ?? ''})`,
    );
  }
}

run().catch(console.error);
