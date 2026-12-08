# Laporan Tugas Perkuliahan
## BAB 10 - Implementasi REST API + PostgreSQL + ORM (Prisma)

- **Nama Proyek:** PedalRaya (Platform Komunitas & Eksplorasi Rute Bersepeda)
- **Nama Mahasiswa:** Rizqi Nawaf Putra Rosyadi
- **NIM:** 103122430010
- **Kelas:** SE08-02
- **Repository GitHub:** https://github.com/gogowap/Pemrograman-WEB-Pedal-raya-_Rizqi-Nawaf-Putra-Rosyadi_1031224300110_SE08-02.git

---

## Ringkasan Pengembangan (Pekan 9 ke Pekan 10)

Pada Pekan 9, backend **PedalRaya** dibangun menggunakan **NestJS** dengan penyimpanan sementara berupa array di memori (`private routes: Route[]`). Pada **Pekan 10 (Bab 10)**, penyimpanan array tersebut digantikan dengan basis data **PostgreSQL** menggunakan **Prisma ORM** sehingga seluruh data rute bersepeda (Create, Read, Update, Delete) tersimpan secara permanen meskipun server NestJS di-restart.

---

## Pembahasan Setiap Tahapan (Instruksi 1 - 6)

### 1. Persiapan Server PostgreSQL Lokal & Pembuatan Basis Data
- Server **PostgreSQL 19** (`postgresql-x64-19`) dijalankan secara lokal pada port `5432`.
- Basis data baru dibuat dengan nama **`pedalraya`**.
- Koneksi basis data dikonfigurasi melalui file `backend/.env` menggunakan variabel `DATABASE_URL`:
  ```env
  DATABASE_URL="postgresql://postgres:<password>@localhost:5432/pedalraya?schema=public"
  PORT=3000
  ```
- Template konfigurasi juga disediakan pada `backend/.env.example`.

---

### 2. Perancangan Model Prisma (`backend/prisma/schema.prisma`)
Model utama **`Route`** dirancang sesuai entitas utama aplikasi PedalRaya (**Rute Bersepeda**) dan dipetakan ke tabel `routes` di PostgreSQL:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Route {
  id               String   @id @default(cuid())
  nama             String   @unique
  kategori         String
  kategoriLabel    String
  lokasi           String
  kondisi          String
  jarak            Float
  elevasi          Int
  durasi           String
  kesulitan        String
  kesulitanLabel   String
  rekomendasi      String
  foto             String
  deskripsi        String
  ringkasanLengkap String?
  waktuTerbaik     String?
  elevasiMaks      String?
  permukaan        Json?
  checkpoints      Json?
  terverifikasi    Boolean  @default(false)
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  @@map("routes")
}
```

---

### 3. Migrasi Awal & Seeding Data
Migrasi awal dijalankan dengan perintah:
```bash
cd backend
npx prisma migrate dev --name init
```
Migrasi menghasilkan folder `backend/prisma/migrations/20261208130447_init/` dan membentuk tabel **`routes`** di database PostgreSQL `pedalraya`.

Selanjutnya dijalankan seeding data awal (`backend/prisma/seed.js`) untuk mengisi 5 rute awal PedalRaya:
```bash
npx prisma db seed
```

---

### 4. Pembuatan `PrismaService` & Integrasi ke `RoutesService` (Tanpa Mengubah CRUD Controller)

#### A. `PrismaService` (`backend/src/prisma/prisma.service.ts`)
```typescript
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
```

#### B. `PrismaModule` (`backend/src/prisma/prisma.module.ts`)
```typescript
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

#### C. `RoutesService` (`backend/src/routes/routes.service.ts`)
`RoutesService` menerima `PrismaService` melalui constructor Dependency Injection dan menggantikan seluruh operasi array memori menjadi query Prisma Client (`this.prisma.route`), sedangkan endpoint CRUD pada `RoutesController` (`create`, `findAll`, `findOne`, `update`, `remove`) tetap berjalan tanpa perubahan logika controller.

---

### 5. Verifikasi Operasi CRUD & Persistensi Data
Seluruh operasi CRUD dijalankan melalui Prisma Client dan tersimpan permanen di PostgreSQL:
- **Create (`POST /routes`):** `this.prisma.route.create({ data: ... })` + validasi duplikat nama (`ConflictException` HTTP 409).
- **Read All (`GET /routes`):** `this.prisma.route.findMany({ where, orderBy: { createdAt: 'desc' } })`.
- **Read One (`GET /routes/:id`):** `this.prisma.route.findUnique({ where: { id } })` + `NotFoundException` (HTTP 404).
- **Update (`PATCH /routes/:id`):** `this.prisma.route.update({ where: { id }, data: ... })`.
- **Delete (`DELETE /routes/:id`):** `this.prisma.route.delete({ where: { id } })`.

**Uji Persistensi:**
Ketika data ditambah, diubah, atau dihapus melalui frontend (`http://localhost:5173`) atau REST Client (`backend/routes.http`), lalu server backend (`npm run start:dev`) dimatikan dan dinyalakan kembali serta halaman browser di-refresh, data tetap sesuai kondisi terakhir di PostgreSQL.

---

### 6. Endpoint Query Lanjutan (Nilai Tambah: Filter `where` & Statistik `count`)
1. **Filter Query (`where`) pada `GET /routes`:**
   Mendukung parameter `?kategori=`, `?kesulitan=`, dan `?search=` menggunakan `Prisma.RouteWhereInput` (`contains` + `mode: 'insensitive'`).
   ```typescript
   if (query?.kategori && query.kategori !== 'all') {
     where.kategori = query.kategori;
   }
   if (query?.kesulitan && query.kesulitan !== 'all') {
     where.kesulitan = query.kesulitan;
   }
   if (query?.search && query.search.trim()) {
     const keyword = query.search.trim();
     where.OR = [
       { nama: { contains: keyword, mode: 'insensitive' } },
       { lokasi: { contains: keyword, mode: 'insensitive' } },
       { deskripsi: { contains: keyword, mode: 'insensitive' } },
     ];
   }
   ```
2. **Endpoint Statistik (`GET /routes/stats`):**
   Menggunakan `count()`, `aggregate()`, dan `groupBy()` dari Prisma Client:
   ```typescript
   async getStats() {
     const [totalRute, totalTerverifikasi, agregat, perKategori] =
       await Promise.all([
         this.prisma.route.count(),
         this.prisma.route.count({ where: { terverifikasi: true } }),
         this.prisma.route.aggregate({
           _sum: { jarak: true, elevasi: true },
           _avg: { jarak: true, elevasi: true },
         }),
         this.prisma.route.groupBy({
           by: ['kategori'],
           _count: { id: true },
         }),
       ]);
     ...
   }
   ```

---

## Lampiran Screenshot

> Letakkan screenshot terbaru Bab 10 (migrasi, tabel PostgreSQL/Prisma Studio, REST Client, tampilan Desktop & Mobile) pada folder `docs/screenshots/` dan sesuaikan tautan berikut bila menambah file baru:

- **REST Client & API:**
  - `docs/screenshots/01-rest-client-get-all.png`
  - `docs/screenshots/02-rest-client-get-one.png`
  - `docs/screenshots/03-rest-client-post-create.png`
  - `docs/screenshots/04-rest-client-patch-update.png`
  - `docs/screenshots/05-rest-client-delete.png`
- **Tampilan Aplikasi Frontend (Desktop & Mobile):**
  - `docs/screenshots/09-frontend-route-list.png` *(Tampilan Desktop)*
  - `docs/screenshots/10-frontend-add-route-modal.png` *(Tambah Rute - POST)*
  - `docs/screenshots/11-frontend-edit-route-modal.png` *(Edit Rute - PATCH)*
  - `docs/screenshots/12-frontend-delete-flow.png` *(Hapus Rute - DELETE)*
  - *(Tambahkan screenshot tampilan Mobile, hasil `npx prisma migrate dev`, dan tabel PostgreSQL/Prisma Studio di `docs/screenshots/` sebelum pengumpulan akhir)*
