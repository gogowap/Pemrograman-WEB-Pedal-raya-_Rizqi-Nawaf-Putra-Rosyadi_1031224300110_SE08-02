import React, { useState, useMemo } from 'react';
import RouteCard from './RouteCard';

export default function RouteList({
  routes,
  onSelectRoute,
  onEditRoute,
  onDeleteRoute,
  onOpenAddModal,
  onResetData,
  favorites = [],
  onToggleFavorite,
}) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [sortBy, setSortBy] = useState('default');

  const filteredRoutes = useMemo(() => {
    return routes
      .filter((r) => {
        if (selectedCategory !== 'all' && r.kategori !== selectedCategory) {
          return false;
        }
        if (selectedDifficulty !== 'all' && r.kesulitan !== selectedDifficulty) {
          return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = r.nama.toLowerCase().includes(q);
          const matchLoc = r.lokasi.toLowerCase().includes(q);
          const matchDesc = r.deskripsi?.toLowerCase().includes(q);
          if (!matchName && !matchLoc && !matchDesc) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'distance-asc') return a.jarak - b.jarak;
        if (sortBy === 'distance-desc') return b.jarak - a.jarak;
        if (sortBy === 'elevation-desc') return b.elevasi - a.elevasi;
        if (sortBy === 'name-asc') return a.nama.localeCompare(b.nama);
        return 0;
      });
  }, [routes, selectedCategory, selectedDifficulty, searchQuery, sortBy]);

  const categories = [
    { id: 'all', label: 'Semua Rute', count: routes.length },
    { id: 'road', label: 'Road Bike', count: routes.filter((r) => r.kategori === 'road').length },
    { id: 'gravel', label: 'Gravel', count: routes.filter((r) => r.kategori === 'gravel').length },
    { id: 'mtb', label: 'Mountain Bike', count: routes.filter((r) => r.kategori === 'mtb').length },
    { id: 'touring', label: 'Touring', count: routes.filter((r) => r.kategori === 'touring').length },
  ];

  return (
    <div className="space-y-8">
      {/* Filter and Search Bar Controls */}
      <div className="bg-white p-6 border border-[#0A0A0A]/20 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#0A0A0A]/10">
          <span className="text-xs font-mono font-bold text-[#0A0A0A] uppercase tracking-wider">
            Pilih Kategori Disiplin:
          </span>
          <span className="text-xs font-mono text-[#525252]">
            Menampilkan {filteredRoutes.length} dari total {routes.length} rute
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`cursor-pointer px-4 py-2 font-mono text-xs font-bold transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#8BFF00] text-[#0A0A0A] border border-[#0A0A0A]'
                    : 'border border-[#0A0A0A]/20 bg-white text-[#0A0A0A] hover:border-[#0A0A0A]'
                }`}
              >
                {cat.label} ({cat.count})
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2">
          <div className="sm:col-span-6 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari rute berdasarkan nama, lokasi, atau daerah..."
              className="w-full px-4 py-2.5 border border-[#0A0A0A]/25 bg-[#F4F4F4] text-xs font-mono text-[#0A0A0A] focus:bg-white focus:outline-none focus:border-[#0A0A0A]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-xs text-[#525252] hover:text-[#0A0A0A] cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          <div className="sm:col-span-3">
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#0A0A0A]/25 bg-[#F4F4F4] text-xs font-mono text-[#0A0A0A] focus:bg-white focus:outline-none focus:border-[#0A0A0A]"
            >
              <option value="all">Semua Kesulitan</option>
              <option value="mudah">Mudah (Pemula)</option>
              <option value="menengah">Menengah</option>
              <option value="sulit">Menantang / Mahir</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#0A0A0A]/25 bg-[#F4F4F4] text-xs font-mono text-[#0A0A0A] focus:bg-white focus:outline-none focus:border-[#0A0A0A]"
            >
              <option value="default">Urutan Standar</option>
              <option value="distance-asc">Jarak: Terpendek</option>
              <option value="distance-desc">Jarak: Terjauh</option>
              <option value="elevation-desc">Elevasi: Tertinggi</option>
              <option value="name-asc">Nama Rute (A - Z)</option>
            </select>
          </div>
        </div>
      </div>

      {routes.length === 0 ? (
        <div className="bg-white p-10 sm:p-14 text-center border-2 border-dashed border-[#0A0A0A]/25 my-6">
          <div className="w-14 h-14 bg-[#8BFF00] text-[#0A0A0A] font-mono font-bold flex items-center justify-center mx-auto mb-4 text-xl">
            0
          </div>
          <h3 className="text-2xl font-bold text-[#0A0A0A] mb-2">
            Belum ada data rute bersepeda
          </h3>
          <p className="text-sm font-mono text-[#525252] max-w-md mx-auto mb-6 leading-relaxed">
            Daftar rute saat ini kosong. Anda dapat menambahkan rute baru melalui formulir input atau memuat ulang rute contoh awal.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onOpenAddModal}
              className="px-5 py-2.5 font-mono text-xs font-bold text-white bg-[#0A0A0A] hover:bg-[#8BFF00] hover:text-[#0A0A0A] transition-colors cursor-pointer"
            >
              + Tambah Rute Baru Sekarang
            </button>
            <button
              onClick={onResetData}
              className="px-5 py-2.5 font-mono text-xs font-bold text-[#0A0A0A] bg-[#F4F4F4] hover:bg-[#8BFF00] transition-colors border border-[#0A0A0A]/20 cursor-pointer"
            >
              Muat Ulang Data Rute Contoh
            </button>
          </div>
        </div>
      ) : filteredRoutes.length === 0 ? (
        <div className="bg-white p-10 text-center border border-[#0A0A0A]/20 my-6">
          <div className="w-12 h-12 bg-[#8BFF00] text-[#0A0A0A] flex items-center justify-center mx-auto mb-3 text-xs font-mono font-bold">
            0
          </div>
          <h3 className="text-xl font-bold text-[#0A0A0A] mb-1">
            Belum ada rute bersepeda yang sesuai kriteria
          </h3>
          <p className="text-xs font-mono text-[#525252] max-w-sm mx-auto mb-4">
            Tidak ditemukan rute untuk filter atau pencarian "{searchQuery || selectedCategory}". Coba ubah kata kunci atau reset filter.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setSelectedDifficulty('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 font-mono text-xs font-bold text-[#0A0A0A] bg-[#8BFF00] hover:bg-[#7AE600] transition-colors cursor-pointer"
          >
            Bersihkan Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRoutes.map((route) => (
            <RouteCard
              key={route.id}
              route={route}
              onSelectRoute={onSelectRoute}
              onEditRoute={onEditRoute}
              onDeleteRoute={onDeleteRoute}
              isFavorite={favorites.includes(route.id)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
