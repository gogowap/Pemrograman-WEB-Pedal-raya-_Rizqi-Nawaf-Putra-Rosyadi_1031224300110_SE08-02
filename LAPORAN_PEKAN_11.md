# Laporan Tugas Perkuliahan
## PEKAN 11 - JWT Auth + Keamanan Dasar

- **Nama Proyek:** PedalRaya (Platform Komunitas & Eksplorasi Rute Bersepeda)
- **Nama Mahasiswa:** Rizqi Nawaf Putra Rosyadi
- **NIM:** 103122430010
- **Kelas:** SE08-02
- **Tech Stack:** NestJS (Backend), React + Vite + Tailwind CSS (Frontend), PostgreSQL + Prisma ORM (Database)
- **Repository GitHub:** https://github.com/gogowap/Pemrograman-WEB-Pedal-raya-_Rizqi-Nawaf-Putra-Rosyadi_1031224300110_SE08-02.git

---

## Bagian 1: Penjelasan Singkat & Kode Implementasi

### A. Bagian Kode yang Menangani JWT Auth

#### 1. Hashing Password (`bcrypt`) & Penerbitan Token (`JwtService`)
File: `backend/src/auth/auth.service.ts`
- Saat **registrasi**, password plaintext di-hash menggunakan `bcrypt.hash(dto.password, 10)` sebelum disimpan ke tabel `users` PostgreSQL.
- Saat **login**, password diverifikasi dengan `bcrypt.compare(dto.password, user.password)`. Jika cocok, `jwtService.signAsync(payload)` menerbitkan `accessToken`.

```typescript
// Registrasi: hash password dengan bcrypt (10 salt rounds)
const hashedPassword = await bcrypt.hash(dto.password, 10);
const user = await this.prisma.user.create({
  data: { nama: dto.nama.trim(), email, password: hashedPassword },
  select: { id: true, nama: true, email: true, role: true, createdAt: true },
});

// Login: verifikasi hash & terbitkan JWT accessToken
const passwordValid = await bcrypt.compare(dto.password, user.password);
if (!passwordValid) {
  throw new UnauthorizedException('Email atau password salah.');
}
const payload = { sub: user.id, email: user.email, role: user.role };
const accessToken = await this.jwtService.signAsync(payload);
return { message: 'Login berhasil.', accessToken, tokenType: 'Bearer', user };
```

#### 2. Validasi Token & Proteksi Endpoint Privat (`JwtStrategy` & `JwtAuthGuard`)
File: `backend/src/auth/strategies/jwt.strategy.ts` dan `backend/src/auth/guards/jwt-auth.guard.ts`
- `JwtStrategy` mengekstrak token dari header `Authorization: Bearer <token>` dan memverifikasi signature dengan `JWT_SECRET`.
- `JwtAuthGuard` dipasang menggunakan `@UseGuards(JwtAuthGuard)` pada endpoint privat (`GET /auth/profile`, `POST /routes`, `PATCH /routes/:id`, `DELETE /routes/:id`). Request tanpa token atau dengan token tidak valid ditolak dengan status `401 Unauthorized`.

```typescript
// backend/src/auth/strategies/jwt.strategy.ts
super({
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  ignoreExpiration: false,
  secretOrKey: configService.get<string>('JWT_SECRET') ?? 'fallback-dev-secret',
});

// backend/src/routes/routes.controller.ts
@UseGuards(JwtAuthGuard)
@Post()
create(@Body() createRouteDto: CreateRouteDto) {
  return this.routesService.create(createRouteDto);
}
```

#### 3. Pengiriman Header `Authorization: Bearer <token>` di Frontend
File: `frontend/src/services/api.js` & `frontend/src/services/authApi.js`
- Token disimpan di `localStorage` (`pedalraya_access_token`) setelah login dan otomatis dilampirkan pada setiap request ke endpoint privat:

```javascript
function authHeader() {
  const token = localStorage.getItem('pedalraya_access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// Contoh pemakaian pada POST /routes
const res = await fetch(API_BASE_URL, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...authHeader(),
  },
  body: JSON.stringify(routeData),
});
```

---

### B. Bagian Kode yang Menangani Keamanan Dasar

#### 1. Security Headers (`helmet`)
File: `backend/src/main.ts`
```typescript
app.use(helmet());
```
`helmet()` secara otomatis menambahkan HTTP security header seperti `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Content-Security-Policy`, dan `Strict-Transport-Security` untuk mencegah *clickjacking*, *MIME-sniffing*, serta membatasi injeksi skrip.

#### 2. Rate Limiting (`@nestjs/throttler`)
File: `backend/src/app.module.ts` & `backend/src/auth/auth.controller.ts`
```typescript
// app.module.ts: rate limit global 100 request / 60 detik per IP
ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }]

// auth.controller.ts: diperketat khusus login (maks 5 percobaan / 60 detik)
@Throttle({ default: { limit: 5, ttl: 60000 } })
@Post('login')
login(@Body() dto: LoginDto) {
  return this.authService.login(dto);
}
```
Jika user mencoba login lebih dari 5 kali dalam 60 detik, server langsung menolak dengan status `429 Too Many Requests` untuk mencegah serangan *brute-force*.

#### 3. Mitigasi Ancaman (SQL Injection & XSS)
- **Mitigasi SQL Injection:** Seluruh query database di `RoutesService` dan `AuthService` menggunakan **Prisma ORM** (`findUnique`, `findMany`, `create`, `update`, `delete`) yang secara internal menggunakan *parameterized queries* / *prepared statements* (bukan penggabungan string SQL mentah), ditambah validasi input ketat oleh `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`) dan `class-validator`.
- **Mitigasi XSS (Cross-Site Scripting):** Frontend **React** melakukan *auto-escaping* pada seluruh data yang dirender di JSX sehingga tag `<script>` tidak akan dieksekusi, diperkuat dengan header `Content-Security-Policy` dari `helmet()`.

---

## Bagian 2: Cara-Cara Menguji & Mengambil Screenshot Bukti

### Langkah 0: Jalankan Backend & Frontend
- **Terminal 1 (Backend):**
  ```bash
  cd backend
  npm run start:dev
  ```
- **Terminal 2 (Frontend):**
  ```bash
  cd frontend
  npm run dev
  ```
- Buka `http://localhost:5173` di browser dan tekan `F12` -> buka tab **Network** (centang *Preserve log* / filter *Fetch/XHR*).

### Screenshot 1: Response Login Berisi `accessToken`
1. Di halaman web (`http://localhost:5173`), klik tombol **Masuk / Daftar** -> tab **Daftar** -> buat akun (misal nama, email, password min. 6 karakter).
2. Setelah registrasi berhasil, pindah ke tab **Masuk**, masukkan email & password, lalu klik **Masuk & Terima JWT**.
3. Di DevTools tab **Network**, klik request `login` -> buka tab **Response**.
4. **Screenshot** bagian JSON response yang menampilkan `"accessToken": "eyJ..."`.

### Screenshot 2: Header `Authorization: Bearer ...` pada Endpoint Privat
1. Dalam keadaan sudah login, buka tab **Eksplorasi Rute**, lalu klik **+ Tambah Rute ke Koleksi** (atau **Edit** / **Hapus** rute).
2. Isi form dan submit.
3. Di DevTools tab **Network**, klik request `routes` (method `POST` / `PATCH` / `DELETE`) -> buka tab **Headers** -> bagian **Request Headers**.
4. **Screenshot** baris `Authorization: Bearer eyJ...`.

### Screenshot 3: Response `401 Unauthorized` Tanpa Token
1. Buka terminal atau REST Client (`backend/routes.http` / Postman / curl), lalu kirim request ke endpoint privat **tanpa** header `Authorization`:
   ```powershell
   curl.exe -i http://localhost:3000/auth/profile
   ```
   atau:
   ```powershell
   curl.exe -i -X POST http://localhost:3000/routes -H "Content-Type: application/json" -d "{}"
   ```
2. **Screenshot** output yang menunjukkan `HTTP/1.1 401 Unauthorized` dan pesan `"Token tidak ditemukan. Sertakan header: Authorization: Bearer <token>"`.

### Screenshot 4: Tabel `users` dengan Password Ter-hash `bcrypt`
1. Jalankan Prisma Studio di terminal baru:
   ```bash
   cd backend
   npx prisma studio
   ```
2. Buka link yang muncul (`http://localhost:5555`), pilih model **User**.
3. **Screenshot** baris user yang menampilkan kolom `password` diawali `$2b$10$...` (bukan plaintext).

### Screenshot 5: Bukti Keamanan Dasar (`Helmet` & `Rate Limiting 429`)
- **Cara A (Security Headers `helmet`):** Di DevTools browser tab **Network**, klik request mana saja ke `localhost:3000` -> buka **Response Headers**. **Screenshot** header `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, dan `Content-Security-Policy`.
- **Cara B (Rate Limiting `429`):** Pada modal **Masuk**, klik **Masuk & Terima JWT** dengan password salah sebanyak **6 kali berturut-turut** dalam waktu kurang dari 1 menit. Pada percobaan ke-6 akan muncul error `ThrottlerException: Too Many Requests` (status `429` di tab Network). **Screenshot** status `429 Too Many Requests` tersebut.
