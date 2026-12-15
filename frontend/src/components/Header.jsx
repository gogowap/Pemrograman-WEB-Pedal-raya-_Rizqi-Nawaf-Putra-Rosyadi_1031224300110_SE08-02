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
    { id: 'routes', label: 'Rute' },
    { id: 'marketplace', label: 'Lapak' },
    { id: 'community', label: 'Komunitas' },
    { id: 'events', label: 'Event' },
    { id: 'spots', label: 'Spots' },
    { id: 'safety', label: 'Safety' },
    { id: 'about', label: 'Tentang' },
  ];

  const handleNavClick = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#0A0A0A]/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Logo */}
        <button
          onClick={() => handleNavClick('beranda')}
          className="flex items-center whitespace-nowrap shrink-0 group text-left cursor-pointer"
          aria-label="PedalRaya Beranda"
        >
          <img
            src="/assets/images/logo-pedalraya.png"
            alt="PedalRaya - Aplikasi Sepeda"
            className="h-14 w-auto object-contain transition-transform group-hover:scale-105"
          />
        </button>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-xs font-mono text-[#525252]">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                  isActive
                    ? 'text-[#0A0A0A] font-bold'
                    : 'hover:text-[#0A0A0A]'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    className="w-2.5 h-2.5 rounded-full border-[2.5px] border-[#8BFF00] inline-block"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Auth, Backend Status & Mobile Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Auth Area */}
          {currentUser ? (
            <div className="flex items-center gap-2">
              <div
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#F4F4F4] border border-[#0A0A0A]/20"
                title={`Login sebagai ${currentUser.email}`}
              >
                <span className="w-5 h-5 bg-[#8BFF00] text-[#0A0A0A] flex items-center justify-center text-[11px] font-mono font-bold">
                  {currentUser.nama?.charAt(0)?.toUpperCase() || 'U'}
                </span>
                <span className="text-xs font-mono font-bold text-[#0A0A0A] max-w-[110px] truncate">
                  {currentUser.nama}
                </span>
              </div>
              <button
                onClick={onLogout}
                className="px-3 py-1.5 text-xs font-mono font-bold text-[#0A0A0A] bg-white border border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Keluar
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-4 py-2 text-xs font-mono font-bold text-white bg-[#0A0A0A] hover:bg-[#8BFF00] hover:text-[#0A0A0A] transition-colors cursor-pointer whitespace-nowrap"
            >
              Masuk / Daftar
            </button>
          )}

          {/* Backend Status Pill */}
          <div
            onClick={onRefreshBackend}
            className={`cursor-pointer px-2.5 py-1.5 text-[11px] font-mono font-semibold flex items-center gap-2 border transition-colors ${
              backendStatus === 'connected'
                ? 'bg-[#F4F4F4] text-[#0A0A0A] border-[#0A0A0A]/20 hover:border-[#0A0A0A]'
                : backendStatus === 'checking'
                ? 'bg-amber-50 text-amber-900 border-amber-400'
                : 'bg-rose-50 text-rose-900 border-rose-400 hover:bg-rose-100'
            }`}
            title="Status koneksi NestJS Backend (Klik untuk re-sync)"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                backendStatus === 'connected'
                  ? 'bg-[#8BFF00] ring-1 ring-[#0A0A0A]/40'
                  : backendStatus === 'checking'
                  ? 'bg-amber-500 animate-ping'
                  : 'bg-rose-500'
              }`}
            />
            <span className="hidden xl:inline">
              {backendStatus === 'connected'
                ? 'API ON'
                : backendStatus === 'checking'
                ? 'SYNC...'
                : 'OFFLINE'}
            </span>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-[#0A0A0A] hover:bg-[#F4F4F4] border border-[#0A0A0A]/15 cursor-pointer focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-menu bg-white border-b border-[#0A0A0A]/20 p-6 shadow-xl flex flex-col gap-2 lg:hidden">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`text-left font-mono text-sm py-2.5 border-b border-[#0A0A0A]/10 flex items-center justify-between transition-colors ${
                activeTab === item.id ? 'font-bold text-[#0A0A0A]' : 'text-[#525252]'
              }`}
            >
              <span>{item.label}</span>
              {activeTab === item.id && (
                <span className="w-2.5 h-2.5 rounded-full border-2 border-[#8BFF00]" />
              )}
            </button>
          ))}

          {/* Auth di drawer mobile */}
          <div className="pt-3 mt-1">
            {currentUser ? (
              <button
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left py-2.5 font-mono text-xs font-bold text-rose-700"
              >
                Keluar ({currentUser.nama})
              </button>
            ) : (
              <button
                onClick={() => {
                  onOpenAuth();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-center py-2.5 font-mono text-xs font-bold text-white bg-[#0A0A0A] hover:bg-[#8BFF00] hover:text-[#0A0A0A] transition-colors"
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
