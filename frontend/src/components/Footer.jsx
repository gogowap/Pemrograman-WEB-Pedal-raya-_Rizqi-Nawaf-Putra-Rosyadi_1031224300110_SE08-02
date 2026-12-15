import React from 'react';

export default function Footer({ setActiveTab }) {
  const currentYear = 2026;

  return (
    <footer className="bg-[#0A0A0A] text-white pt-16 pb-12 border-t-4 border-[#8BFF00] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/15">
          
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="inline-flex items-center bg-white px-3 py-1.5 border border-white/20">
              <img
                src="/assets/images/logo-pedalraya.png"
                alt="PedalRaya - Aplikasi Sepeda"
                className="h-12 w-auto object-contain"
              />
            </div>
            <p className="text-xs font-mono text-white/70 leading-relaxed max-w-sm">
              Platform komunitas, lapak jual beli, dan petualangan pesepeda di seluruh Indonesia. Menemukan rute baru, terhubung dengan komunitas, dan mengedepankan keselamatan bersepeda.
            </p>
            <div className="flex items-center gap-3 text-xs font-mono text-[#8BFF00]">
              <span>#FindYourRoute</span>
              <span>·</span>
              <span>#MeetYourPeople</span>
              <span>·</span>
              <span>#RideBeyond</span>
            </div>
          </div>

          {/* Quick Links 1: Rute & Lapak */}
          <div>
            <h4 className="text-xs font-mono font-bold text-[#8BFF00] uppercase tracking-wider mb-4">
              Eksplorasi & Lapak
            </h4>
            <ul className="space-y-2 text-xs font-mono text-white/75">
              <li>
                <button
                  onClick={() => {
                    setActiveTab('routes');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#8BFF00] transition-colors cursor-pointer"
                >
                  Semua Rute Gowes
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveTab('marketplace');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#8BFF00] transition-colors cursor-pointer font-bold text-white"
                >
                  Lapak Jual Beli Sepeda
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveTab('routes');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#8BFF00] transition-colors cursor-pointer"
                >
                  Gravel & All-Road
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveTab('routes');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#8BFF00] transition-colors cursor-pointer"
                >
                  Mountain Bike (MTB)
                </button>
              </li>
            </ul>
          </div>

          {/* Quick Links 2: Komunitas & Spots */}
          <div>
            <h4 className="text-xs font-mono font-bold text-[#8BFF00] uppercase tracking-wider mb-4">
              Komunitas & Event
            </h4>
            <ul className="space-y-2 text-xs font-mono text-white/75">
              <li>
                <button
                  onClick={() => {
                    setActiveTab('community');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#8BFF00] transition-colors cursor-pointer"
                >
                  Direktori Komunitas
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveTab('events');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#8BFF00] transition-colors cursor-pointer"
                >
                  Jadwal & Agenda
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveTab('spots');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#8BFF00] transition-colors cursor-pointer"
                >
                  Titik Ramah Pesepeda
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveTab('safety');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#8BFF00] transition-colors cursor-pointer"
                >
                  Panduan Keselamatan
                </button>
              </li>
            </ul>
          </div>

          {/* Quick Links 3: Info */}
          <div>
            <h4 className="text-xs font-mono font-bold text-[#8BFF00] uppercase tracking-wider mb-4">
              Tentang Kami
            </h4>
            <ul className="space-y-2 text-xs font-mono text-white/75">
              <li>
                <button
                  onClick={() => {
                    setActiveTab('about');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#8BFF00] transition-colors cursor-pointer"
                >
                  Manifesto & Visi
                </button>
              </li>
              <li>
                <a href="mailto:halo@pedalraya.id" className="hover:text-[#8BFF00] transition-colors">
                  Kontak: halo@pedalraya.id
                </a>
              </li>
              <li className="text-white/50 text-[11px] pt-2">
                Stack: NestJS + React + PostgreSQL + Prisma
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-white/50">
          <p>© {currentYear} PedalRaya Indonesia. Hak Cipta Dilindungi.</p>
          <p className="text-[#8BFF00]">
            Eksplorasi Alam Indonesia dengan Bersepeda.
          </p>
        </div>
      </div>
    </footer>
  );
}
