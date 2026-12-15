import React from 'react';

export default function RouteCard({
  route,
  onSelectRoute,
  onEditRoute,
  onDeleteRoute,
  isFavorite,
  onToggleFavorite,
}) {
  const {
    id,
    nama,
    kategoriLabel,
    lokasi,
    kondisi,
    jarak,
    elevasi,
    durasi,
    kesulitanLabel,
    rekomendasi,
    foto,
    deskripsi,
  } = route;

  return (
    <article className="route-card bg-white overflow-hidden border border-[#0A0A0A]/15 hover:border-[#0A0A0A] flex flex-col group transition-all">
      {/* Thumbnail + Badges (Monochrome B&W photo + Neon Lime accent) */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#141414]">
        <img
          src={foto}
          alt={nama}
          className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 transition-all duration-500 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            e.target.src = '/assets/images/Jalur Kabut Pinus Mangunan.webp';
          }}
        />
        <div className="absolute top-3 left-3 bg-[#8BFF00] text-[#0A0A0A] px-2.5 py-1 text-[11px] font-mono font-bold uppercase tracking-wider">
          {kategoriLabel}
        </div>
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <span className="bg-[#0A0A0A] text-white px-2.5 py-1 text-[11px] font-mono font-bold">
            {kesulitanLabel}
          </span>
          {onToggleFavorite && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(id);
              }}
              className={`w-7 h-7 flex items-center justify-center transition-colors cursor-pointer ${
                isFavorite
                  ? 'bg-[#8BFF00] text-[#0A0A0A]'
                  : 'bg-[#0A0A0A]/80 text-white hover:bg-[#8BFF00] hover:text-[#0A0A0A]'
              }`}
              title={isFavorite ? 'Hapus dari favorit' : 'Simpan rute'}
              aria-label="Favorit"
            >
              ♥
            </button>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono text-[#525252] font-semibold mb-2">
            <span className="w-2 h-2 rounded-full border-2 border-[#8BFF00] shrink-0" />
            <span className="line-clamp-1">{lokasi}</span>
            <span aria-hidden="true">·</span>
            <span className="line-clamp-1">{kondisi}</span>
          </div>

          <h3 className="text-xl font-bold text-[#0A0A0A] transition-colors mb-2">
            <button
              onClick={() => onSelectRoute(route)}
              className="text-left hover:underline cursor-pointer"
            >
              {nama}
            </button>
          </h3>

          <p className="text-sm text-[#525252] line-clamp-2 mb-4">
            {deskripsi}
          </p>
        </div>

        {/* Metrics Grid */}
        <div>
          <div className="grid grid-cols-3 py-3 border-y border-[#0A0A0A]/10 text-center mb-4 text-xs font-mono">
            <div>
              <span className="block text-[10px] uppercase text-[#525252]">Jarak</span>
              <strong className="font-bold text-[#0A0A0A] tabular-nums text-sm">
                {jarak} km
              </strong>
            </div>
            <div className="border-x border-[#0A0A0A]/10">
              <span className="block text-[10px] uppercase text-[#525252]">Elevasi</span>
              <strong className="font-bold text-[#0A0A0A] tabular-nums text-sm">
                {elevasi} m
              </strong>
            </div>
            <div>
              <span className="block text-[10px] uppercase text-[#525252]">Durasi</span>
              <strong className="font-bold text-[#0A0A0A] tabular-nums text-sm">
                {durasi}
              </strong>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-[#525252] line-clamp-1 flex-1">
              {rekomendasi}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              {onEditRoute && (
                <button
                  onClick={() => onEditRoute(route)}
                  className="py-1.5 px-2.5 text-xs font-mono font-bold text-[#0A0A0A] hover:bg-[#8BFF00] border border-[#0A0A0A]/25 transition-colors cursor-pointer"
                  title="Ubah rute (PATCH via API)"
                >
                  ✎ Edit
                </button>
              )}
              {onDeleteRoute && (
                <button
                  onClick={() => onDeleteRoute(id)}
                  className="py-1.5 px-2.5 text-xs font-mono font-bold text-rose-700 hover:bg-rose-50 border border-rose-300 transition-colors cursor-pointer"
                  title="Hapus rute dari backend/state"
                >
                  Hapus
                </button>
              )}
              <button
                onClick={() => onSelectRoute(route)}
                className="py-1.5 px-3 text-xs font-mono font-bold text-white bg-[#0A0A0A] hover:bg-[#8BFF00] hover:text-[#0A0A0A] transition-colors cursor-pointer whitespace-nowrap"
              >
                Detail →
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
