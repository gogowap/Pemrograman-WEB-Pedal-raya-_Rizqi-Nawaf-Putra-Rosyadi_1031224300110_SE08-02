import type {
  RouteCategory,
  RouteDifficulty,
} from '../routes/entities/route.entity.js';

export interface RouteDraft {
  nama: string;
  kategori: RouteCategory;
  lokasi: string;
  jarak: number;
  elevasi: number;
  durasi: string;
  kesulitan: RouteDifficulty;
  kondisi: string;
  rekomendasi: string;
  deskripsi: string;
}

export interface NormalizedRouteDraft {
  draft: RouteDraft;
  usedFallback: boolean;
}

const FALLBACK_DRAFT: RouteDraft = {
  nama: 'Rute Gowes Baru',
  kategori: 'gravel',
  lokasi: 'Lokasi belum ditentukan',
  jarak: 20,
  elevasi: 0,
  durasi: '1 Jam',
  kesulitan: 'menengah',
  kondisi: 'Permukaan belum diverifikasi',
  rekomendasi: 'Periksa rem, ban, dan perlengkapan keselamatan',
  deskripsi:
    'Draf rute otomatis. Periksa dan lengkapi informasi sebelum menyimpan.',
};

const CATEGORIES: RouteCategory[] = [
  'road',
  'gravel',
  'mtb',
  'touring',
  'leisure',
];
const DIFFICULTIES: RouteDifficulty[] = ['mudah', 'menengah', 'sulit'];
type DraftTextField =
  'nama' | 'lokasi' | 'durasi' | 'kondisi' | 'rekomendasi' | 'deskripsi';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSafeText(value: unknown, min: number, max: number): value is string {
  if (
    typeof value !== 'string' ||
    value.trim().length < min ||
    value.trim().length > max
  ) {
    return false;
  }

  for (const character of value) {
    const code = character.charCodeAt(0);
    if (code <= 31 || code === 127) return false;
  }
  return true;
}

export function normalizeRouteDraft(value: unknown): NormalizedRouteDraft {
  const source = isRecord(value) ? value : {};
  let usedFallback = !isRecord(value);

  const text = (key: DraftTextField, min: number, max: number): string => {
    const candidate = source[key];
    if (isSafeText(candidate, min, max)) return candidate.trim();
    usedFallback = true;
    return FALLBACK_DRAFT[key];
  };

  const category =
    CATEGORIES.find((item) => item === source.kategori) ??
    FALLBACK_DRAFT.kategori;
  if (category !== source.kategori) usedFallback = true;

  const difficulty =
    DIFFICULTIES.find((item) => item === source.kesulitan) ??
    FALLBACK_DRAFT.kesulitan;
  if (difficulty !== source.kesulitan) usedFallback = true;

  const distance =
    typeof source.jarak === 'number' &&
    Number.isFinite(source.jarak) &&
    source.jarak >= 0.1 &&
    source.jarak <= 300
      ? source.jarak
      : FALLBACK_DRAFT.jarak;
  if (distance !== source.jarak) usedFallback = true;

  const elevation =
    typeof source.elevasi === 'number' &&
    Number.isFinite(source.elevasi) &&
    source.elevasi >= 0 &&
    source.elevasi <= 10000
      ? source.elevasi
      : FALLBACK_DRAFT.elevasi;
  if (elevation !== source.elevasi) usedFallback = true;

  return {
    draft: {
      nama: text('nama', 3, 100),
      kategori: category,
      lokasi: text('lokasi', 3, 100),
      jarak: distance,
      elevasi: elevation,
      durasi: text('durasi', 2, 40),
      kesulitan: difficulty,
      kondisi: text('kondisi', 3, 120),
      rekomendasi: text('rekomendasi', 3, 160),
      deskripsi: text('deskripsi', 10, 500),
    },
    usedFallback,
  };
}
