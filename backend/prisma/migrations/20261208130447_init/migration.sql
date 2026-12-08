-- CreateTable
CREATE TABLE "routes" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "kategoriLabel" TEXT NOT NULL,
    "lokasi" TEXT NOT NULL,
    "kondisi" TEXT NOT NULL,
    "jarak" DOUBLE PRECISION NOT NULL,
    "elevasi" INTEGER NOT NULL,
    "durasi" TEXT NOT NULL,
    "kesulitan" TEXT NOT NULL,
    "kesulitanLabel" TEXT NOT NULL,
    "rekomendasi" TEXT NOT NULL,
    "foto" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "ringkasanLengkap" TEXT,
    "waktuTerbaik" TEXT,
    "elevasiMaks" TEXT,
    "permukaan" JSONB,
    "checkpoints" JSONB,
    "terverifikasi" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "routes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "routes_nama_key" ON "routes"("nama");
