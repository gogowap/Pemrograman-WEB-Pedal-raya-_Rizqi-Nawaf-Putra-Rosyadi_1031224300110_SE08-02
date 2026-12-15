# Laporan Tugas Perkuliahan
## PEKAN 11 - JWT Auth + Keamanan Dasar

- **Nama Proyek:** PedalRaya (Platform Komunitas & Eksplorasi Rute Bersepeda)
- **Nama Mahasiswa:** Rizqi Nawaf Putra Rosyadi
- **NIM:** 103122430010
- **Kelas:** SE08-02
- **Tech Stack:** NestJS (Backend), React + Vite + Tailwind CSS (Frontend), PostgreSQL + Prisma ORM (Database)
- **Repository GitHub:** https://github.com/gogowap/Pemrograman-WEB-Pedal-raya-_Rizqi-Nawaf-Putra-Rosyadi_1031224300110_SE08-02.git

---

## Ringkasan Implementasi JWT Auth & Keamanan Dasar

### 1. Bagian Kode yang Menangani JWT Auth
1. **Registrasi & Hashing Password (`backend/src/auth/auth.service.ts` - `register()`):**
   Saat user mendaftar melalui `POST /auth/register`, password dari `RegisterDto` tidak pernah disimpan sebagai plaintext. Password di-hash menggunakan `bcrypt.hash(dto.password, 10)` (10 salt rounds) sehingga tersimpan di tabel `users` PostgreSQL dalam format hash `$2b$10$...` (60 karakter).
2. **Login & Penerbitan JWT (`backend/src/auth/auth.service.ts` - `login()`):**
   Saat user login melalui `POST /auth/login`, password diverifikasi dengan `bcrypt.compare(dto.password, user.password)`. Jika cocok, `JwtService.signAsync(payload)` menerbitkan `accessToken` JWT berisi `{ sub: user.id, email, role }`.
3. **Proteksi Endpoint Privat (`JwtStrategy` & `JwtAuthGuard`):**
   - `backend/src/auth/strategies/jwt.strategy.ts` mengekstrak token dari header `Authorization: Bearer <token>` dan memverifikasi tanda tangan token menggunakan `JWT_SECRET`.
   - `backend/src/auth/guards/jwt-auth.guard.ts` dipasang via `@UseGuards(JwtAuthGuard)` pada endpoint privat:
     - `GET /auth/profile` (`backend/src/auth/auth.controller.ts`)
     - `POST /routes`, `PATCH /routes/:id`, dan `DELETE /routes/:id` (`backend/src/routes/routes.controller.ts`)
   - Request tanpa token atau dengan token tidak valid otomatis ditolak dengan status `401 Unauthorized`.
4. **Integrasi Frontend (`frontend/src/services/authApi.js` & `api.js`):**
   Setelah login, frontend menyimpan `accessToken` di `localStorage` dan melampirkan header `Authorization: Bearer <token>` pada setiap request privat.

### 2. Bagian Kode yang Menangani Keamanan Dasar & Mitigasi Ancaman
1. **Security Headers dengan Helmet (`backend/src/main.ts`):**
   `app.use(helmet())` menambahkan HTTP security headers secara otomatis (seperti `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Content-Security-Policy`, `Strict-Transport-Security`) untuk mencegah clickjacking, MIME-sniffing, dan membatasi eksekusi skrip berbahaya.
2. **Rate Limiting (`backend/src/app.module.ts` & `auth.controller.ts`):**
   `ThrottlerModule` + `ThrottlerGuard` membatasi request secara global (100 request/menit/IP) dan diperketat dengan `@Throttle({ default: { limit: 5, ttl: 60000 } })` pada `POST /auth/login` (maksimal 5 percobaan per 60 detik per IP; percobaan ke-6 ditolak dengan `429 Too Many Requests`) untuk mencegah serangan brute-force.
3. **Mitigasi Ancaman (SQL Injection & XSS):**
   - **SQL Injection:** Seluruh query database menggunakan **Prisma ORM** (`findUnique`, `findMany`, `create`, `update`, `delete`) yang secara internal memakai *parameterized queries* / *prepared statements*, bukan penggabungan string SQL mentah, ditambah validasi tipe input lewat `ValidationPipe` + `class-validator`.
   - **XSS (Cross-Site Scripting):** Frontend **React** secara default melakukan *auto-escaping* pada seluruh data yang dirender di JSX, diperkuat dengan header `Content-Security-Policy` dari `helmet()` di backend.

---

## Daftar Screenshot yang Perlu Dilampirkan ke Dokumen PDF/Word
1. **Response Login (`POST /auth/login`)** yang menampilkan `accessToken`.
2. **Tab Network Browser** saat mengakses endpoint privat (`POST /routes` atau `GET /auth/profile`) yang menampilkan header `Authorization: Bearer ...`.
3. **Response `401 Unauthorized`** saat mengakses endpoint privat tanpa token.
4. **Isi Tabel `users` di PostgreSQL / Prisma Studio** yang menunjukkan kolom `password` sudah berupa hash `bcrypt` (`$2b$10$...`).
5. **Bukti Keamanan Dasar:** Response `429 Too Many Requests` setelah >5 kali percobaan login, dan/atau tab Network Response Headers yang menampilkan header dari `helmet` (`X-Content-Type-Options`, `X-Frame-Options`).
