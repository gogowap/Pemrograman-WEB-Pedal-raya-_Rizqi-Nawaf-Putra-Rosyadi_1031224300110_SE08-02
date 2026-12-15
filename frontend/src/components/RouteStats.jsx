import React from 'react';

export default function RouteStats({ routes, onOpenAddModal, onResetData }) {
  const totalRoutes = routes.length;
  const totalDistance = routes.reduce((sum, r) => sum + (Number(r.jarak) || 0), 0);
  const totalElevation = routes.reduce((sum, r) => sum + (Number(r.elevasi) || 0), 0);
  const avgElevation = totalRoutes > 0 ? Math.round(totalElevation / totalRoutes) : 0;

  const categoriesCount = routes.reduce((acc, r) => {
    const cat = r.kategori || 'other';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="bg-white p-6 sm:p-8 mb-8 border border-[#0A0A0A]/20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#0A0A0A]/10 mb-6">
        <div>
          <span className="text-xs font-mono font-bold text-[#525252] uppercase tracking-wider flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full border-2 border-[#8BFF00] inline-block" />
            Ringkasan Statistik Entitas Rute
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0A0A0A]">
            Data Koleksi Rute PedalRaya
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {totalRoutes === 0 ? (
            <button
              onClick={onResetData}
              className="px-4 py-2 font-mono text-xs font-bold text-[#0A0A0A] bg-[#8BFF00] hover:bg-[#7AE600] transition-colors cursor-pointer"
            >
              Muat Ulang Rute Contoh
            </button>
          ) : (
            <button
              onClick={onResetData}
              className="px-3 py-1.5 font-mono text-xs font-medium text-[#525252] hover:text-[#0A0A0A] hover:bg-[#F4F4F4] border border-transparent hover:border-[#0A0A0A]/20 transition-colors cursor-pointer"
              title="Reset ke rute awal"
            >
              Sync Data
            </button>
          )}
          <button
            onClick={onOpenAddModal}
            className="px-4 py-2 font-mono text-xs font-bold text-white bg-[#0A0A0A] hover:bg-[#8BFF00] hover:text-[#0A0A0A] transition-colors cursor-pointer"
          >
            + Tambah Rute
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 text-center">
        <div className="bg-[#F4F4F4] p-4 border border-[#0A0A0A]/10">
          <span className="block text-[11px] font-mono font-bold text-[#525252] uppercase tracking-wider mb-1">
            Total Rute
          </span>
          <strong className="text-3xl font-bold text-[#0A0A0A] tabular-nums">
            {totalRoutes}
          </strong>
          <span className="block text-[11px] font-mono text-[#525252] mt-1">Rute Aktif Terdata</span>
        </div>

        <div className="bg-[#F4F4F4] p-4 border border-[#0A0A0A]/10">
          <span className="block text-[11px] font-mono font-bold text-[#525252] uppercase tracking-wider mb-1">
            Total Jarak
          </span>
          <strong className="text-3xl font-bold text-[#0A0A0A] tabular-nums">
            {totalDistance.toLocaleString('id-ID')} km
          </strong>
          <span className="block text-[11px] font-mono text-[#525252] mt-1">Akumulasi Jalur</span>
        </div>

        <div className="bg-[#F4F4F4] p-4 border border-[#0A0A0A]/10">
          <span className="block text-[11px] font-mono font-bold text-[#525252] uppercase tracking-wider mb-1">
            Rata-rata Elevasi
          </span>
          <strong className="text-3xl font-bold text-[#0A0A0A] tabular-nums">
            +{avgElevation.toLocaleString('id-ID')} m
          </strong>
          <span className="block text-[11px] font-mono text-[#525252] mt-1">Tanjakan per Rute</span>
        </div>

        <div className="bg-[#F4F4F4] p-4 border border-[#0A0A0A]/10">
          <span className="block text-[11px] font-mono font-bold text-[#525252] uppercase tracking-wider mb-1">
            Kategori Disiplin
          </span>
          <div className="flex flex-wrap justify-center gap-1 mt-1 text-[11px] font-mono font-semibold text-[#0A0A0A]">
            <span className="px-1.5 py-0.5 bg-white border border-[#0A0A0A]/15">
              Road: {categoriesCount.road || 0}
            </span>
            <span className="px-1.5 py-0.5 bg-white border border-[#0A0A0A]/15">
              Gravel: {categoriesCount.gravel || 0}
            </span>
            <span className="px-1.5 py-0.5 bg-white border border-[#0A0A0A]/15">
              MTB: {categoriesCount.mtb || 0}
            </span>
            <span className="px-1.5 py-0.5 bg-white border border-[#0A0A0A]/15">
              Tour: {categoriesCount.touring || 0}
            </span>
          </div>
          <span className="block text-[10px] font-mono text-[#525252] mt-1">Variasi Disiplin</span>
        </div>
      </div>
    </div>
  );
}
