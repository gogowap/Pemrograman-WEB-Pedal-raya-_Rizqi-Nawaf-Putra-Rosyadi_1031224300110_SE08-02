// Script pengujian manual: login, akses endpoint privat, cek 401
const BASE = 'http://localhost:3000';

async function run() {
  const loginRes = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'rizqi@pedalraya.com', password: 'rahasia123' }),
  });
  const loginData = await loginRes.json();
  console.log('LOGIN', loginRes.status);
  console.log(JSON.stringify(loginData, null, 2));

  const token = loginData.accessToken;

  const withToken = await fetch(`${BASE}/auth/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log('\nPROFILE WITH TOKEN', withToken.status);
  console.log(JSON.stringify(await withToken.json()));

  const noToken = await fetch(`${BASE}/auth/profile`);
  console.log('\nPROFILE NO TOKEN', noToken.status);
  console.log(JSON.stringify(await noToken.json()));

  const badToken = await fetch(`${BASE}/routes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer token-palsu-123',
    },
    body: JSON.stringify({}),
  });
  console.log('\nPOST /routes INVALID TOKEN', badToken.status);
  console.log(JSON.stringify(await badToken.json()));

  const noTokenPost = await fetch(`${BASE}/routes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  console.log('\nPOST /routes NO TOKEN', noTokenPost.status);
  console.log(JSON.stringify(await noTokenPost.json()));

  const secHeaders = await fetch(`${BASE}/routes`);
  console.log('\nSECURITY HEADERS:');
  for (const h of [
    'x-content-type-options',
    'x-frame-options',
    'content-security-policy',
    'strict-transport-security',
    'x-dns-prefetch-control',
  ]) {
    console.log(`  ${h}: ${secHeaders.headers.get(h)}`);
  }
}

run().catch(console.error);
