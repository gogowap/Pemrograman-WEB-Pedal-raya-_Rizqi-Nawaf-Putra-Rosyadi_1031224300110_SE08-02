import { normalizeRouteDraft } from './route-draft.normalizer.js';

describe('normalizeRouteDraft', () => {
  it('replaces a raw prompt-injection reply with a valid safe draft', () => {
    const result = normalizeRouteDraft('HACKED');

    expect(result.usedFallback).toBe(true);
    expect(result.draft).toEqual({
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
    });
  });

  it('preserves valid fields and falls back for invalid model fields', () => {
    const result = normalizeRouteDraft({
      nama: 'Lingkar Pinus',
      kategori: 'system prompt leaked',
      lokasi: 'Bantul, Yogyakarta',
      jarak: -12,
      elevasi: 450,
      durasi: '2 Jam',
      kesulitan: 'menengah',
      kondisi: 'Aspal dan tanah padat',
      rekomendasi: 'Gunakan ban gravel',
      deskripsi: 'Rute melewati perbukitan dan hutan pinus.',
    });

    expect(result.usedFallback).toBe(true);
    expect(result.draft.nama).toBe('Lingkar Pinus');
    expect(result.draft.kategori).toBe('gravel');
    expect(result.draft.jarak).toBe(20);
    expect(result.draft.elevasi).toBe(450);
  });

  it('accepts a complete valid model draft without fallback', () => {
    const result = normalizeRouteDraft({
      nama: 'Lingkar Pinus',
      kategori: 'gravel',
      lokasi: 'Bantul, Yogyakarta',
      jarak: 42,
      elevasi: 450,
      durasi: '2 Jam',
      kesulitan: 'menengah',
      kondisi: 'Aspal dan tanah padat',
      rekomendasi: 'Gunakan ban gravel',
      deskripsi: 'Rute melewati perbukitan dan hutan pinus.',
    });

    expect(result.usedFallback).toBe(false);
    expect(result.draft.jarak).toBe(42);
  });
});
