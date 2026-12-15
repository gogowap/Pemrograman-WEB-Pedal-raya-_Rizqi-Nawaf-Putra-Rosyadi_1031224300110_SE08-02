import React, { useState } from 'react';

export default function Header({
  activeTab,
  setActiveTab,
  backendStatus,
  onRefreshBackend,
  currentUser,
  onOpenAuth,
  onLogout,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'routes', label: 'Eksplorasi Rute' },
    { id: 'marketplace', label: 'Jual Beli' },
    { id: 'community', label: 'Komunitas' },
    { id: 'events', label: 'Event' },
    { id: 'spots', label: 'Titik Pesepeda' },
    { id: 'safety', label: 'Keselamatan' },
    { id: 'about', label: 'Tentang' },
  ];

  const handleNavClick = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 bg-[#F6F4ED]/95 backdrop-blur-md border-b border-[#244B37]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
        
        {/* Zone 1: Brand Wordmark */}
        <button
          onClick={() => handleNavClick('beranda')}
          className="flex items-center gap-2.5 text-[#183426] text-xl font-bold tracking-tight whitespace-nowrap shrink-0 group text-left cursor-pointer"
        >
          <span className="w-10 h-10 rounded-xl bg-[#244B37] text-white flex items-center justify-center transition-transform group-hover:scale-105 shadow-sm">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18.5" cy="17.5" r="3.5" />
              <circle cx="5.5" cy="17.5" r="3.5" />
              <circle cx="15" cy="5" r="1" />
              <path d="M12 17.5V14l-3-3 4-3 2 3h2" />
            </svg>
          </span>
          <span className="text-xl font-extrabold tracking-tight text-[#183426]">
            Pedal<span className="text-[#78916A]">Raya</span>
          </span>
        </button>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-semibold text-[#292D28]/80">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#244B37] border-b-2 border-[#244B37] pb-1 font-bold'
                    : 'hover:text-[#244B37]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Auth, Backend Status & Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Auth Area: tampilkan user login atau tombol Masuk */}
          {currentUser ? (
            <div className="flex items-center gap-2">
              <div
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#244B37]/10 border border-[#244B37]/20"
                title={`Login sebagai ${currentUser.email}`}
              >
                <span className="w-6 h-6 rounded-full bg-[#244B37] text-white flex items-center justify-center text-[11px] font-extrabold">
                  {currentUser.nama?.charAt(0)?.toUpperCase() || 'U'}
                </span>
                <span className="text-xs font-bold text-[#244B37] max-w-[120px] truncate">
                  {currentUser.nama}
                </span>
              </div>
              <button
                onClick={onLogout}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#244B37] bg-white border border-[#244B37]/20 hover:bg-[#78916A]/10 transition-all cursor-pointer whitespace-nowrap"
              >
                Keluar
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#244B37] hover:bg-[#183426] transition-all shadow-sm cursor-pointer whitespace-nowrap"
            >
              Masuk / Daftar
            </button>
          )}

          {/* Backend Status Pill */}
          <div
            onClick={onRefreshBackend}
            className={`cursor-pointer px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 border transition-all ${
              backendStatus === 'connected'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                : backendStatus === 'checking'
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
            }`}
            title="Status koneksi NestJS Backend (Klik untuk re-sync)"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                backendStatus === 'connected'
                  ? 'bg-emerald-500 animate-pulse'
                  : backendStatus === 'checking'
                  ? 'bg-amber-500 animate-ping'
                  : 'bg-rose-500'
              }`}
            />
            <span className="hidden sm:inline">
              {backendStatus === 'connected'
                ? 'NestJS API Terhubung'
                : backendStatus === 'checking'
                ? 'Menghubungkan...'
                : 'Mode Offline (Klik Re-sync)'}
            </span>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-[#292D28] hover:bg-[#244B37]/5 cursor-pointer focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-menu bg-[#F6F4ED] border-b border-[#244B37]/15 p-6 shadow-xl flex flex-col gap-3 lg:hidden">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`text-left text-base py-2.5 border-b border-[#244B37]/10 transition-colors ${
                activeTab === item.id ? 'font-bold text-[#244B37]' : 'font-medium text-[#292D28]'
              }`}
            >
              {item.label}
            </button>
          ))}

          {/* Auth di drawer mobile */}
          <div className="pt-3 mt-1 border-t border-[#244B37]/15">
            {currentUser ? (
              <button
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left py-2.5 text-sm font-bold text-rose-700"
              >
                Keluar ({currentUser.nama})
              </button>
            ) : (
              <button
                onClick={() => {
                  onOpenAuth();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-center py-2.5 rounded-xl text-sm font-bold text-white bg-[#244B37] hover:bg-[#183426] transition-all"
              >
                Masuk / Daftar
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
