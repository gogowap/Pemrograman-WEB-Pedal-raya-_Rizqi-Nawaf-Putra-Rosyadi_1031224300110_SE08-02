import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const initialRoutes = [
  {
    id: 'route-1',
    nama: 'Jalur Kabut Pinus Mangunan',
    kategori: 'gravel',
    kategoriLabel: 'Gravel & All-Road',
    lokasi: 'Dlingo, Bantul, DI Yogyakarta',
    kondisi: 'Tanah Padat & Aspal Rusak',
    jarak: 38,
    elevasi: 620,
    durasi: '2.5 Jam',
    kesulitan: 'menengah',
    kesulitanLabel: 'Menengah',
    rekomendasi: 'Rekomendasi Ban: 38-45c',
    foto: '/assets/images/Jalur Kabut Pinus Mangunan.webp',
    deskripsi:
      'Kombinasi jalan tanah padat dan aspal pedesaan di tengah hutan pinus yang sejuk dengan aroma getah pohon segar di pagi hari.',
    ringkasanLengkap:
      'Perjalanan menembus segarnya kanopi pinus di perbukitan Dlingo. Menggabungkan aspal pedesaan yang tenang dengan lintasan tanah padat berhawa sejuk dan panorama lembah Sungai Oya.',
    waktuTerbaik: '06:00 - 09:30 WIB',
    elevasiMaks: '480 mdpl',
    permukaan: { aspal: 65, tanah: 25, makadam: 10 },
    checkpoints: [
      {
        km: 'KM 0',
        nama: 'Pasar Tradisional Imogiri',
        desc: 'Titik temu sarapan sebelum tanjakan, tersedia toilet dan warung air mineral.',
      },
      {
        km: 'KM 22',
        nama: 'Puncak Becici & Hutan Pinus Asri',
        desc: 'Area teduh dengan angin sepoi-sepoi dan pisang rebus.',
      },
      {
        km: 'KM 38',
        nama: 'Kedai Kopi Omah Dhuwur',
        desc: 'Garis akhir perjalanan dan tempat sharing cerita gowes.',
      },
    ],
    terverifikasi: true,
    createdAt: new Date('2026-10-01T08:00:00.000Z'),
  },
  {
    id: 'route-2',
    nama: 'Tanjakan Lingkar Kaldera Sembalun',
    kategori: 'road',
    kategoriLabel: 'Road Bike',
    lokasi: 'Sembalun, Lombok Timur',
    kondisi: 'Aspal Hotmix Mulus',
    jarak: 74,
    elevasi: 1150,
    durasi: '4.0 Jam',
    kesulitan: 'sulit',
    kesulitanLabel: 'Menantang / Mahir',
    rekomendasi: 'Rasio Gear: 34T / 32T',
    foto: '/assets/images/Tanjakan Lingkar Kaldera Sembalun.jpg',
    deskripsi:
      'Aspal mulus menembus punggung bukit vulkanik dengan gradien rata-rata 7% dan pemandangan lembah sawah terasering luas.',
    ringkasanLengkap:
      'Rute road bike kelas dunia melintasi punggung kaldera Rinjani berstandar kejuaraan.',
    waktuTerbaik: '05:30 - 10:00 WITA',
    elevasiMaks: '1.150 mdpl',
    permukaan: { aspal: 95, tanah: 0, makadam: 5 },
    checkpoints: [
      {
        km: 'KM 0',
        nama: 'Gerbang Wisata Sembalun',
        desc: 'Briefing keamanan dan cek rem sebelum tanjakan.',
      },
      {
        km: 'KM 55',
        nama: 'Pusuk Sembalun Summit',
        desc: 'Puncak tanjakan utama dengan suhu sejuk 18 C.',
      },
    ],
    terverifikasi: true,
    createdAt: new Date('2026-10-05T07:30:00.000Z'),
  },
  {
    id: 'route-3',
    nama: 'Merapi Foothills Classic Loop',
    kategori: 'road',
    kategoriLabel: 'Road Bike',
    lokasi: 'Sleman, DI Yogyakarta',
    kondisi: 'Aspal Lebar & Tanjakan Teratur',
    jarak: 48,
    elevasi: 540,
    durasi: '2.2 Jam',
    kesulitan: 'menengah',
    kesulitanLabel: 'Menengah',
    rekomendasi: 'Kondisi: 95% Aspal Mulus',
    foto: '/assets/images/Merapi Foothills Classic Loop.jpg',
    deskripsi:
      'Rute sarapan favorit peloton Yogyakarta dari pusat kota menuju lereng selatan Merapi dengan udara sejuk pagi hari.',
    ringkasanLengkap:
      'Rute klasik pagi hari yang digemari pehobi road bike berlatar kerucut Gunung Merapi megah.',
    waktuTerbaik: '05:30 - 08:30 WIB',
    elevasiMaks: '600 mdpl',
    permukaan: { aspal: 95, tanah: 0, makadam: 5 },
    checkpoints: [
      {
        km: 'KM 0',
        nama: 'Tugu Pal Putih',
        desc: 'Titik kumpul pagi peloton kota Yogyakarta.',
      },
      {
        km: 'KM 32',
        nama: 'Kaliurang Viewpoint',
        desc: 'Kopi klotok dan jadah tempe hangat khas lereng Merapi.',
      },
    ],
    terverifikasi: true,
    createdAt: new Date('2026-10-10T06:15:00.000Z'),
  },
  {
    id: 'route-4',
    nama: 'Lintas Cangar Pegunungan Welirang',
    kategori: 'touring',
    kategoriLabel: 'Touring & Bikepacking',
    lokasi: 'Batu - Pacet, Jawa Timur',
    kondisi: 'Aspal Berkelok Lembah Hijau',
    jarak: 52,
    elevasi: 980,
    durasi: '3.5 Jam',
    kesulitan: 'sulit',
    kesulitanLabel: 'Menantang / Mahir',
    rekomendasi: 'Rekomendasi Lampu & Windbreaker',
    foto: '/assets/images/Lintas Cangar Pegunungan Welirang.jpg',
    deskripsi:
      'Menghubungkan Kota Batu dengan Mojokerto melewati sumber air panas Cangar di celah Gunung Welirang dan Anjasmoro.',
    ringkasanLengkap:
      'Tantangan epik perbatasan dataran tinggi Jawa Timur dihiasi perkebunan apel dan hutan lumut tropis.',
    waktuTerbaik: '06:00 - 11:00 WIB',
    elevasiMaks: '1.450 mdpl',
    permukaan: { aspal: 85, tanah: 5, makadam: 10 },
    checkpoints: [],
    terverifikasi: false,
    createdAt: new Date('2026-10-12T09:00:00.000Z'),
  },
  {
    id: 'route-5',
    nama: 'Loop Jalur Hijau Sungai Cisadane',
    kategori: 'leisure',
    kategoriLabel: 'Santai / Leisure',
    lokasi: 'Tangerang, Banten',
    kondisi: 'Paving Block & Aspal Rata',
    jarak: 18,
    elevasi: 45,
    durasi: '1.2 Jam',
    kesulitan: 'mudah',
    kesulitanLabel: 'Pemula / Santai',
    rekomendasi: 'Cocok untuk Sepeda Lipat / Urban Bike',
    foto: '/assets/images/pexels-run-ffwpu-5687405.jpg',
    deskripsi:
      'Gowes santai keluarga menyusuri tepian Sungai Cisadane dengan jalur khusus pesepeda yang teduh dan rindang.',
    ringkasanLengkap:
      'Rute santai yang nyaman untuk pesepeda pemula dan keluarga di tepian Sungai Cisadane.',
    waktuTerbaik: '06:30 - 08:30 WIB',
    elevasiMaks: '45 mdpl',
    permukaan: { aspal: 80, tanah: 10, makadam: 10 },
    checkpoints: [],
    terverifikasi: true,
    createdAt: new Date('2026-10-15T06:45:00.000Z'),
  },
];

async function main() {
  for (const route of initialRoutes) {
    await prisma.route.upsert({
      where: { id: route.id },
      update: {},
      create: route,
    });
  }
  console.log('Seed data 5 rute awal berhasil dimasukkan ke PostgreSQL.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
