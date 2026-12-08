import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateRouteDto } from './dto/create-route.dto.js';
import { UpdateRouteDto } from './dto/update-route.dto.js';
import { RouteCategory, RouteDifficulty } from './entities/route.entity.js';

@Injectable()
export class RoutesService {
  // Menghubungkan PrismaService melalui Dependency Injection (menggantikan array memori)
  constructor(private readonly prisma: PrismaService) {}

  private readonly categoryLabels: Record<RouteCategory, string> = {
    road: 'Road Bike',
    gravel: 'Gravel & All-Road',
    mtb: 'Mountain Bike (MTB)',
    touring: 'Touring & Bikepacking',
    leisure: 'Santai / Leisure',
  };

  private readonly difficultyLabels: Record<RouteDifficulty, string> = {
    mudah: 'Pemula / Santai',
    menengah: 'Menengah',
    sulit: 'Menantang / Mahir',
  };

  /**
   * CREATE - Tambah Rute Baru ke PostgreSQL melalui Prisma Client
   */
  async create(createRouteDto: CreateRouteDto) {
    const trimmedName = createRouteDto.nama.trim();

    // Cek duplikasi nama rute (case-insensitive)
    const existing = await this.prisma.route.findFirst({
      where: {
        nama: {
          equals: trimmedName,
          mode: 'insensitive',
        },
      },
    });

    if (existing) {
      throw new ConflictException(
        `Rute dengan nama "${trimmedName}" sudah terdaftar di PedalRaya. Harap gunakan nama rute yang unik.`,
      );
    }

    const calculatedDurasi =
      createRouteDto.durasi?.trim() ||
      `${(Number(createRouteDto.jarak) / 20).toFixed(1)} Jam`;

    const permukaanData = {
      aspal:
        createRouteDto.kategori === 'road'
          ? 95
          : createRouteDto.kategori === 'gravel'
            ? 60
            : 30,
      tanah:
        createRouteDto.kategori === 'mtb'
          ? 65
          : createRouteDto.kategori === 'gravel'
            ? 30
            : 5,
      makadam: 10,
    };

    const checkpointsData = [
      {
        km: 'KM 0',
        nama: 'Titik Awal Keberangkatan',
        desc: `Start kumpul di ${createRouteDto.lokasi.trim()}. Briefing rute dan protokol keamanan.`,
      },
      {
        km: `KM ${Math.round(Number(createRouteDto.jarak) * 0.5)}`,
        nama: 'Rest Point & Puncak Tanjakan',
        desc: 'Rehidrasi air mineral, menikmati panorama alam lokal.',
      },
      {
        km: `KM ${createRouteDto.jarak}`,
        nama: 'Finish & Spot Ramah Sepeda',
        desc: 'Garis akhir gowes, sharing cerita petualangan.',
      },
    ];

    return this.prisma.route.create({
      data: {
        nama: trimmedName,
        kategori: createRouteDto.kategori,
        kategoriLabel:
          this.categoryLabels[createRouteDto.kategori] || 'Gowes Petualang',
        lokasi: createRouteDto.lokasi.trim(),
        kondisi: createRouteDto.kondisi?.trim() || 'Aspal Halus & Tanah Padat',
        jarak: Number(createRouteDto.jarak),
        elevasi: Number(createRouteDto.elevasi) || 0,
        durasi: calculatedDurasi,
        kesulitan: createRouteDto.kesulitan,
        kesulitanLabel:
          this.difficultyLabels[createRouteDto.kesulitan] || 'Menengah',
        rekomendasi:
          createRouteDto.rekomendasi?.trim() ||
          'Periksa kondisi rem dan tekanan ban',
        foto:
          createRouteDto.foto?.trim() ||
          '/assets/images/Jalur Kabut Pinus Mangunan.webp',
        deskripsi:
          createRouteDto.deskripsi?.trim() ||
          'Rute petualangan bersepeda pilihan komunitas PedalRaya.',
        ringkasanLengkap:
          createRouteDto.deskripsi?.trim() ||
          'Rute indah dengan pesona bentang alam khas nusantara.',
        waktuTerbaik: '06:00 - 09:30 WIB',
        elevasiMaks: `${createRouteDto.elevasi || 400} mdpl`,
        permukaan: permukaanData,
        checkpoints: checkpointsData,
        terverifikasi: createRouteDto.terverifikasi ?? false,
      },
    });
  }

  /**
   * READ ALL - Ambil semua rute dari PostgreSQL dengan query filter (where)
   */
  async findAll(query?: {
    kategori?: string;
    kesulitan?: string;
    search?: string;
  }) {
    const where: Prisma.RouteWhereInput = {};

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

    return this.prisma.route.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * STATISTIK LANJUTAN (Opsional Poin 6) - Menggunakan count, aggregate, dan groupBy Prisma
   */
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

    return {
      totalRute,
      totalTerverifikasi,
      totalJarakKm: Number((agregat._sum.jarak ?? 0).toFixed(1)),
      totalElevasiMeter: agregat._sum.elevasi ?? 0,
      rataRataJarakKm: Number((agregat._avg.jarak ?? 0).toFixed(1)),
      rataRataElevasiMeter: Math.round(agregat._avg.elevasi ?? 0),
      distribusiKategori: perKategori.map((item) => ({
        kategori: item.kategori,
        jumlah: item._count.id,
      })),
    };
  }

  /**
   * READ ONE - Ambil satu rute berdasarkan ID
   */
  async findOne(id: string) {
    if (!id || !id.trim()) {
      throw new BadRequestException('ID rute tidak boleh kosong.');
    }

    const route = await this.prisma.route.findUnique({
      where: { id },
    });

    if (!route) {
      throw new NotFoundException(
        `Rute dengan ID "${id}" tidak ditemukan pada sistem PedalRaya.`,
      );
    }

    return route;
  }

  /**
   * UPDATE - Perbarui data rute di PostgreSQL berdasarkan ID
   */
  async update(id: string, updateRouteDto: UpdateRouteDto) {
    const existingRoute = await this.prisma.route.findUnique({
      where: { id },
    });

    if (!existingRoute) {
      throw new NotFoundException(
        `Gagal memperbarui: Rute dengan ID "${id}" tidak ditemukan.`,
      );
    }

    if (updateRouteDto.nama) {
      const trimmedName = updateRouteDto.nama.trim();
      const duplicate = await this.prisma.route.findFirst({
        where: {
          id: { not: id },
          nama: {
            equals: trimmedName,
            mode: 'insensitive',
          },
        },
      });

      if (duplicate) {
        throw new ConflictException(
          `Nama rute "${trimmedName}" sudah digunakan oleh rute lain. Silakan pilih nama lain.`,
        );
      }
    }

    const nextKategori = updateRouteDto.kategori ?? existingRoute.kategori;
    const nextKesulitan = updateRouteDto.kesulitan ?? existingRoute.kesulitan;

    return this.prisma.route.update({
      where: { id },
      data: {
        nama: updateRouteDto.nama
          ? updateRouteDto.nama.trim()
          : existingRoute.nama,
        lokasi: updateRouteDto.lokasi
          ? updateRouteDto.lokasi.trim()
          : existingRoute.lokasi,
        kategori: nextKategori,
        kategoriLabel: updateRouteDto.kategori
          ? this.categoryLabels[updateRouteDto.kategori] ||
            existingRoute.kategoriLabel
          : existingRoute.kategoriLabel,
        kesulitan: nextKesulitan,
        kesulitanLabel: updateRouteDto.kesulitan
          ? this.difficultyLabels[updateRouteDto.kesulitan] ||
            existingRoute.kesulitanLabel
          : existingRoute.kesulitanLabel,
        jarak:
          updateRouteDto.jarak !== undefined
            ? Number(updateRouteDto.jarak)
            : existingRoute.jarak,
        elevasi:
          updateRouteDto.elevasi !== undefined
            ? Number(updateRouteDto.elevasi)
            : existingRoute.elevasi,
        durasi:
          updateRouteDto.durasi?.trim() ||
          (updateRouteDto.jarak !== undefined
            ? `${(Number(updateRouteDto.jarak) / 20).toFixed(1)} Jam`
            : existingRoute.durasi),
        kondisi:
          updateRouteDto.kondisi !== undefined
            ? updateRouteDto.kondisi.trim()
            : existingRoute.kondisi,
        rekomendasi:
          updateRouteDto.rekomendasi !== undefined
            ? updateRouteDto.rekomendasi.trim()
            : existingRoute.rekomendasi,
        foto:
          updateRouteDto.foto !== undefined
            ? updateRouteDto.foto.trim()
            : existingRoute.foto,
        deskripsi:
          updateRouteDto.deskripsi !== undefined
            ? updateRouteDto.deskripsi.trim()
            : existingRoute.deskripsi,
        terverifikasi:
          updateRouteDto.terverifikasi !== undefined
            ? updateRouteDto.terverifikasi
            : existingRoute.terverifikasi,
      },
    });
  }

  /**
   * DELETE - Hapus rute secara permanen dari PostgreSQL
   */
  async remove(id: string) {
    const existingRoute = await this.prisma.route.findUnique({
      where: { id },
    });

    if (!existingRoute) {
      throw new NotFoundException(
        `Gagal menghapus: Rute dengan ID "${id}" tidak ditemukan.`,
      );
    }

    const deletedRoute = await this.prisma.route.delete({
      where: { id },
    });

    return {
      message: `Rute "${deletedRoute.nama}" berhasil dihapus dari koleksi PedalRaya.`,
      deletedRoute,
    };
  }
}
