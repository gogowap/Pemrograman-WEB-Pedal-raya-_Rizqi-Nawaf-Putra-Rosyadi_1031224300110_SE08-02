import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import RouteStats from './components/RouteStats';
import RouteForm from './components/RouteForm';
import RouteList from './components/RouteList';
import RouteCard from './components/RouteCard';
import RouteDetailModal from './components/RouteDetailModal';
import MarketplaceStats from './components/MarketplaceStats';
import MarketplaceForm from './components/MarketplaceForm';
import MarketplaceList from './components/MarketplaceList';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import CommunitySection from './components/CommunitySection';
import EventsSection from './components/EventsSection';
import SpotsSection from './components/SpotsSection';
import SafetySection from './components/SafetySection';
import AboutSection from './components/AboutSection';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import AiChatWidget from './components/AiChatWidget';
import { INITIAL_ROUTES, INITIAL_PRODUCTS } from './data/mockData';
import { routeApi } from './services/api';
import { authApi, tokenStorage } from './services/authApi';

export default function App() {
  // ==========================================
  // STATE MANAGEMENT (TUGAS 6 & BAB 9 NESTJS)
  // ==========================================
  const [routes, setRoutes] = useState(INITIAL_ROUTES);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);

  // Backend Integration State (NestJS API)
  const [backendStatus, setBackendStatus] = useState('checking'); // 'connected' | 'disconnected' | 'checking'
  const [isEditingRoute, setIsEditingRoute] = useState(null);

  // Sinkronisasi data rute dengan backend NestJS
  const loadRoutesFromBackend = useCallback(async () => {
    setBackendStatus('checking');
    try {
      const data = await routeApi.getRoutes();
      if (Array.isArray(data)) {
        setRoutes(data);
      }
      setBackendStatus('connected');
      setToastMessage('Terhubung ke Backend NestJS (:3000)');
      setTimeout(() => setToastMessage(''), 3000);
    } catch (err) {
      console.warn('Backend NestJS belum aktif, beralih ke in-memory lokal:', err);
      setBackendStatus('disconnected');
    }
  }, []);

  useEffect(() => {
    loadRoutesFromBackend();
  }, [loadRoutesFromBackend]);

  // Tab navigation state
  const [activeTab, setActiveTab] = useState('beranda');

  // Detail Modal states
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Form Modal states
  const [isAddRouteOpen, setIsAddRouteOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);

  // Favorites state
  const [favoriteRoutes, setFavoriteRoutes] = useState(['route-1', 'route-2']);
  const [favoriteProducts, setFavoriteProducts] = useState(['prod-1', 'prod-2']);

  // Global toast
  const [toastMessage, setToastMessage] = useState('');

  // ==========================================
  // AUTH STATE (JWT Auth)
  // ==========================================
  const [currentUser, setCurrentUser] = useState(() => tokenStorage.getUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Dipanggil setelah login berhasil (token sudah tersimpan di localStorage)
  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    setIsAuthModalOpen(false);
    setToastMessage(`Selamat datang, ${user.nama}! JWT tersimpan di browser.`);
    setTimeout(() => setToastMessage(''), 5000);
  };

  // Logout: hapus token JWT dari localStorage
  const handleLogout = () => {
    authApi.logout();
    setCurrentUser(null);
    setToastMessage('Berhasil keluar. Token JWT dihapus dari browser.');
    setTimeout(() => setToastMessage(''), 5000);
  };

  const handleOpenAddRoute = () => {
    if (!currentUser) {
      setToastMessage('Login terlebih dahulu untuk membuat draf dan menambahkan rute.');
      setIsAuthModalOpen(true);
      return;
    }
    setIsAddRouteOpen(true);
  };

  // Home Quick search state
  const [homeSearch, setHomeSearch] = useState({
    lokasi: '',
    kategori: '',
    kesulitan: '',
  });

  // ==========================================
  // HANDLERS UNTUK ENTITAS PRODUK (MARKETPLACE)
  // ==========================================
  // 5.b: Form controlled component tambah item produk baru
  const handleAddProduct = (newProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    setIsAddProductOpen(false);
    setToastMessage(`Iklan "${newProduct.nama}" berhasil dipasang di Lapak!`);
    setTimeout(() => setToastMessage(''), 5000);
  };

  // Hapus item produk dari state (memungkinkan pengujian conditional rendering data kosong)
  const handleDeleteProduct = (productId) => {
    const prod = products.find((p) => p.id === productId);
    if (window.confirm(`Hapus barang "${prod?.nama || 'ini'}" dari lapak?`)) {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setToastMessage('Produk telah dihapus dari lapak.');
      setTimeout(() => setToastMessage(''), 4000);
    }
  };

  const handleResetProducts = () => {
    setProducts(INITIAL_PRODUCTS);
    setToastMessage('Data produk lapak berhasil dipulihkan.');
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleToggleFavoriteProduct = (productId) => {
    setFavoriteProducts((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  // ==========================================
  // HANDLERS UNTUK ENTITAS RUTE (CRUD NESTJS)
  // ==========================================
  // CREATE: Tambah rute baru ke Backend (HTTP POST /routes)
  const handleAddRoute = async (newRoute) => {
    try {
      const payload = {
        nama: newRoute.nama,
        kategori: newRoute.kategori,
        lokasi: newRoute.lokasi,
        jarak: Number(newRoute.jarak),
        elevasi: Number(newRoute.elevasi) || 0,
        kesulitan: newRoute.kesulitan,
        durasi: newRoute.durasi,
        kondisi: newRoute.kondisi,
        rekomendasi: newRoute.rekomendasi,
        foto: newRoute.foto,
        deskripsi: newRoute.deskripsi,
        terverifikasi: false,
      };

      const created = await routeApi.createRoute(payload);
      setRoutes((prev) => [created, ...prev]);
      setIsAddRouteOpen(false);
      setBackendStatus('connected');
      setToastMessage(`Berhasil! Rute "${created.nama}" disimpan ke Backend NestJS.`);
    } catch (err) {
      // Menangkap ConflictException (nama duplikat) atau ValidationError dari ValidationPipe
      setToastMessage(`Gagal simpan rute: ${err.message}`);
      console.error('Error create route:', err);
    }
    setTimeout(() => setToastMessage(''), 5000);
  };

  // UPDATE: Perbarui rute di Backend (HTTP PATCH /routes/:id)
  const handleUpdateRoute = async (routeId, updateData) => {
    try {
      const updated = await routeApi.updateRoute(routeId, updateData);
      setRoutes((prev) => prev.map((r) => (r.id === routeId ? updated : r)));
      if (selectedRoute && selectedRoute.id === routeId) {
        setSelectedRoute(updated);
      }
      setIsEditingRoute(null);
      setBackendStatus('connected');
      setToastMessage(`Berhasil! Rute "${updated.nama}" diperbarui di Backend NestJS.`);
    } catch (err) {
      setToastMessage(`Gagal memperbarui rute: ${err.message}`);
      console.error('Error update route:', err);
    }
    setTimeout(() => setToastMessage(''), 5000);
  };

  // DELETE: Hapus rute dari Backend (HTTP DELETE /routes/:id)
  const handleDeleteRoute = async (routeId) => {
    const rute = routes.find((r) => r.id === routeId);
    if (!window.confirm(`Hapus rute "${rute?.nama || 'ini'}" dari koleksi PedalRaya?`)) {
      return;
    }

    try {
      await routeApi.deleteRoute(routeId);
      setRoutes((prev) => prev.filter((r) => r.id !== routeId));
      if (selectedRoute && selectedRoute.id === routeId) {
        setSelectedRoute(null);
      }
      setBackendStatus('connected');
      setToastMessage(`Rute "${rute?.nama || routeId}" berhasil dihapus dari Backend NestJS.`);
    } catch (err) {
      // Fallback lokal jika backend tidak merespons
      setRoutes((prev) => prev.filter((r) => r.id !== routeId));
      setToastMessage(`Rute dihapus secara lokal (${err.message}).`);
    }
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleResetRoutes = () => {
    loadRoutesFromBackend();
    setToastMessage('Data rute disinkronkan ulang dengan server.');
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleToggleFavoriteRoute = (routeId) => {
    setFavoriteRoutes((prev) =>
      prev.includes(routeId) ? prev.filter((id) => id !== routeId) : [...prev, routeId]
    );
  };

  const handleHomeSearchSubmit = (e) => {
    e.preventDefault();
    setActiveTab('routes');
  };

  return (
    <div className="bg-[#F4F4F4] text-[#0A0A0A] antialiased min-h-screen flex flex-col selection:bg-[#8BFF00] selection:text-[#0A0A0A]">
      
      {/* Komponen Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        backendStatus={backendStatus}
        onRefreshBackend={loadRoutesFromBackend}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Global Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0A0A0A] text-white px-5 py-3 shadow-2xl text-xs font-mono font-semibold flex items-center gap-3 border-2 border-[#8BFF00] animate-fade-in">
          <span className="w-2.5 h-2.5 rounded-full bg-[#8BFF00] shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage('')}
            className="text-white/60 hover:text-[#8BFF00] font-bold ml-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1">

        {/* ========================================================
            TAB 1: BERANDA
            ======================================================== */}
        {activeTab === 'beranda' && (
          <div>
            {/* Hero Section - Editorial Sport Brutalist */}
            <section className="relative bg-white border-b border-[#0A0A0A]/15 overflow-hidden">
              <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12">

                  {/* Top-Left & Center Acid Lime Block */}
                  <div className="lg:col-span-7 bg-[#8BFF00] text-[#0A0A0A] p-8 sm:p-10 lg:p-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center border-b lg:border-r border-[#0A0A0A]/15">
                    <div className="md:col-span-5 space-y-5">
                      <span className="text-xs font-mono font-bold uppercase tracking-widest block">
                        Ekspedisi Bersepeda
                      </span>
                      <p className="text-xs font-mono leading-relaxed text-[#0A0A0A]/85">
                        Platform kurasi rute gowes, lapak komunitas, titik singgah, dan panduan keselamatan pesepeda Indonesia.
                      </p>
                      <div className="flex flex-wrap items-center gap-4 pt-1">
                        <button
                          onClick={() => setActiveTab('routes')}
                          className="px-5 py-2.5 bg-[#0A0A0A] text-white hover:bg-white hover:text-[#0A0A0A] font-mono text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Jelajahi Rute
                        </button>
                        <span className="font-mono text-xl font-bold tracking-tight">
                          &gt; {String(routes.length).padStart(2, '0')}
                        </span>
                      </div>
                      <div>
                        <button
                          onClick={() => setActiveTab('marketplace')}
                          className="text-xs font-mono font-bold underline underline-offset-4 hover:opacity-75 cursor-pointer"
                        >
                          Buka Lapak Jual Beli ({products.length}) →
                        </button>
                      </div>
                    </div>

                    <div className="md:col-span-7">
                      <h1 className="text-5xl sm:text-6xl lg:text-[4.25rem] font-bold tracking-tight leading-none text-[#0A0A0A] mb-4">
                        PedalRaya
                      </h1>
                      <p className="font-mono text-lg sm:text-xl text-[#0A0A0A]/90 leading-snug">
                        Temukan Jalan Baru.
                        <span className="block text-sm mt-1 text-[#0A0A0A]/75">
                          Road Bike · Gravel · MTB · Touring
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Top-Right Photo Extension (Desktop) */}
                  <div className="lg:col-span-5 relative min-h-[340px] lg:min-h-[420px] bg-[#141414] overflow-hidden border-b border-[#0A0A0A]/15">
                    <img
                      src="/assets/images/pexels-run-ffwpu-5687405.jpg"
                      alt="Pesepeda melintasi jalan pegunungan saat matahari terbit"
                      className="w-full h-full object-cover grayscale contrast-125"
                    />
                    <div className="absolute right-0 top-6 bottom-6 w-2.5 bg-[#8BFF00]" />
                    <div className="absolute bottom-4 left-4 right-6 bg-[#0A0A0A]/85 text-white p-3.5 border-l-4 border-[#8BFF00]">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#8BFF00] block">
                        Rute Pilihan
                      </span>
                      <p className="text-xs font-bold mt-0.5">
                        Tanjakan Kaldera Rinjani · 1.150 m
                      </p>
                    </div>
                  </div>

                  {/* Bottom-Left Rules / Metrics Panel */}
                  <div className="lg:col-span-4 bg-[#F4F4F4] p-8 sm:p-10 border-b lg:border-b-0 lg:border-r border-[#0A0A0A]/15 space-y-5">
                    <div>
                      <h2 className="text-lg font-mono font-bold text-[#0A0A0A]">
                        Statistik &amp; Aturan
                      </h2>
                      <p className="text-xs font-mono text-[#525252] mt-1">
                        Data langsung dari PostgreSQL &amp; komunitas terbuka.
                      </p>
                    </div>

                    <div className="space-y-4 font-mono">
                      <div className="flex items-start gap-3">
                        <span className="w-3 h-3 rounded-full border-[2.5px] border-[#8BFF00] mt-1 shrink-0" />
                        <div>
                          <strong className="text-xs font-bold text-[#0A0A0A] block">
                            Total Jarak Rute
                          </strong>
                          <span className="text-xs text-[#525252] tabular-nums">
                            {routes.reduce((acc, r) => acc + (Number(r.jarak) || 0), 0)}+ km terkurasi
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <span className="w-3 h-3 rounded-full border-[2.5px] border-[#8BFF00] mt-1 shrink-0" />
                        <div>
                          <strong className="text-xs font-bold text-[#0A0A0A] block">
                            Barang di Lapak
                          </strong>
                          <span className="text-xs text-[#525252] tabular-nums">
                            {products.length} perlengkapan aktif
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <span className="w-3 h-3 rounded-full border-[2.5px] border-[#8BFF00] mt-1 shrink-0" />
                        <div>
                          <strong className="text-xs font-bold text-[#0A0A0A] block">
                            Komunitas Gowes
                          </strong>
                          <span className="text-xs text-[#525252]">
                            54 grup · No One Left Behind
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom-Right Monochrome Track Blueprint Visual */}
                  <div className="lg:col-span-8 relative min-h-[340px] lg:min-h-[400px] bg-[#1A1A1A] overflow-hidden flex items-center justify-center">
                    <img
                      src="/assets/images/Merapi Foothills Classic Loop.jpg"
                      alt="Lintasan bersepeda pegunungan"
                      className="absolute inset-0 w-full h-full object-cover grayscale contrast-125 opacity-85"
                    />
                    {/* Neon Lime Geometric Overlay */}
                    <svg
                      viewBox="0 0 600 200"
                      className="relative z-10 w-4/5 max-w-lg h-36 opacity-95"
                      fill="none"
                    >
                      <rect x="20" y="20" width="560" height="160" stroke="#8BFF00" strokeWidth="2.5" />
                      <line x1="300" y1="20" x2="300" y2="180" stroke="#8BFF00" strokeWidth="1.5" />
                      <line x1="160" y1="20" x2="160" y2="180" stroke="#8BFF00" strokeWidth="1" strokeOpacity="0.6" />
                      <line x1="440" y1="20" x2="440" y2="180" stroke="#8BFF00" strokeWidth="1" strokeOpacity="0.6" />
                      <line x1="20" y1="100" x2="580" y2="100" stroke="#8BFF00" strokeWidth="1" strokeOpacity="0.6" />
                      <path
                        d="M 20,160 Q 120,140 200,90 T 360,65 T 580,140"
                        stroke="#8BFF00"
                        strokeWidth="3"
                      />
                    </svg>
                    <div className="absolute right-0 top-6 bottom-6 w-2.5 bg-[#8BFF00] z-10" />
                  </div>

                </div>
              </div>
            </section>

            {/* Quick Search Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 mb-14 relative z-20">
              <div className="bg-white p-6 sm:p-8 border border-[#0A0A0A]/20 shadow-sm">
                <div className="mb-4 flex items-center justify-between border-b border-[#0A0A0A]/10 pb-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#0A0A0A]">Pencarian Cepat Rute</h2>
                    <p className="text-xs font-mono text-[#525252]">
                      Temukan jalur bersepeda yang sesuai dengan gaya dan kesiapan Anda
                    </p>
                  </div>
                  <span className="text-[11px] font-mono font-bold bg-[#8BFF00] text-[#0A0A0A] px-2.5 py-1 hidden sm:inline-block">
                    LIVE FILTER
                  </span>
                </div>

                <form onSubmit={handleHomeSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono font-bold text-[#0A0A0A] uppercase tracking-wider mb-1.5">
                      Lokasi / Daerah
                    </label>
                    <input
                      type="text"
                      value={homeSearch.lokasi}
                      onChange={(e) => setHomeSearch({ ...homeSearch, lokasi: e.target.value })}
                      placeholder="Yogyakarta, Lombok, Bogor..."
                      className="w-full px-3.5 py-2.5 border border-[#0A0A0A]/25 bg-[#F4F4F4] text-sm text-[#0A0A0A] focus:bg-white focus:outline-none focus:border-[#0A0A0A]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono font-bold text-[#0A0A0A] uppercase tracking-wider mb-1.5">
                      Jenis Sepeda
                    </label>
                    <select
                      value={homeSearch.kategori}
                      onChange={(e) => setHomeSearch({ ...homeSearch, kategori: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-[#0A0A0A]/25 bg-[#F4F4F4] text-sm text-[#0A0A0A] focus:bg-white focus:outline-none focus:border-[#0A0A0A]"
                    >
                      <option value="">Semua Kategori</option>
                      <option value="road">Road Bike</option>
                      <option value="gravel">Gravel</option>
                      <option value="mtb">Mountain Bike (MTB)</option>
                      <option value="touring">Touring &amp; Bikepacking</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono font-bold text-[#0A0A0A] uppercase tracking-wider mb-1.5">
                      Tingkat Kesulitan
                    </label>
                    <select
                      value={homeSearch.kesulitan}
                      onChange={(e) => setHomeSearch({ ...homeSearch, kesulitan: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-[#0A0A0A]/25 bg-[#F4F4F4] text-sm text-[#0A0A0A] focus:bg-white focus:outline-none focus:border-[#0A0A0A]"
                    >
                      <option value="">Semua Tingkat</option>
                      <option value="mudah">Mudah (Pemula)</option>
                      <option value="menengah">Menengah (Intermediate)</option>
                      <option value="sulit">Menantang (Expert)</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full py-2.5 px-6 font-mono font-bold text-sm text-white bg-[#0A0A0A] hover:bg-[#8BFF00] hover:text-[#0A0A0A] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Temukan Rute ({routes.length})</span>
                    </button>
                  </div>
                </form>
              </div>
            </section>

            {/* Featured Routes Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-[#525252] uppercase mb-2">
                    <span className="w-2.5 h-2.5 rounded-full border-2 border-[#8BFF00] inline-block" />
                    <span>Kurasi Pilihan</span>
                    <span aria-hidden="true">·</span>
                    <span>Terverifikasi Komunitas</span>
                  </div>
                  <h2 className="text-3xl font-bold text-[#0A0A0A] tracking-tight">
                    Rute Pilihan Petualangan
                  </h2>
                  <p className="text-sm text-[#525252] mt-1">
                    Jalur dengan pemandangan terbaik, kondisi jalan jelas, dan titik istirahat aman.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('routes')}
                  className="inline-flex items-center gap-2 text-xs font-mono font-bold px-4 py-2 border border-[#0A0A0A] text-[#0A0A0A] hover:bg-[#8BFF00] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Lihat Semua {routes.length} Rute</span>
                  <span>→</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {routes.slice(0, 3).map((route) => (
                  <RouteCard
                    key={route.id}
                    route={route}
                    onSelectRoute={setSelectedRoute}
                    onEditRoute={(r) => setIsEditingRoute(r)}
                    onDeleteRoute={handleDeleteRoute}
                    isFavorite={favoriteRoutes.includes(route.id)}
                    onToggleFavorite={handleToggleFavoriteRoute}
                  />
                ))}
              </div>
            </section>

            {/* Marketplace Highlights Section */}
            <section className="bg-white py-16 border-y border-[#0A0A0A]/15">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-[#525252] uppercase mb-2">
                      <span className="w-2.5 h-2.5 rounded-full border-2 border-[#8BFF00] inline-block" />
                      <span>Lapak Komunitas Terbaru</span>
                      <span aria-hidden="true">·</span>
                      <span>Jual Beli Sepeda &amp; Gear</span>
                    </div>
                    <h2 className="text-3xl font-bold text-[#0A0A0A] tracking-tight">
                      Lapak Jual Beli Terverifikasi
                    </h2>
                    <p className="text-sm text-[#525252] mt-1">
                      Temukan sepeda bekas mulus, komponen groupset, helm, dan perlengkapan dari sesama rekan pesepeda.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('marketplace')}
                    className="inline-flex items-center gap-2 text-xs font-mono font-bold px-4 py-2 border border-[#0A0A0A] text-[#0A0A0A] hover:bg-[#8BFF00] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Buka Lapak ({products.length} Barang)</span>
                    <span>→</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {products.slice(0, 4).map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelectProduct={setSelectedProduct}
                      onDeleteProduct={handleDeleteProduct}
                      isFavorite={favoriteProducts.includes(product.id)}
                      onToggleFavorite={handleToggleFavoriteProduct}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* Cycling Discipline Categories */}
            <section className="py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-12">
                  <span className="text-xs font-mono font-bold text-[#525252] uppercase tracking-wider block mb-1">
                    Ragam Disiplin
                  </span>
                  <h2 className="text-3xl font-bold text-[#0A0A0A]">
                    Pilih Gaya Bersepeda Favorit Anda
                  </h2>
                  <p className="text-xs sm:text-sm font-mono text-[#525252] mt-1">
                    Setiap disiplin menawarkan sensasi kebebasan dan tantangan yang unik.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  {[
                    { label: 'Road Bike', desc: 'Aspal mulus & kecepatan peloton', cat: 'road', tag: '01' },
                    { label: 'Gravel', desc: 'Tanah padat & petualangan alam', cat: 'gravel', tag: '02' },
                    { label: 'MTB', desc: 'Singletrack rimba & tantangan teknikal', cat: 'mtb', tag: '03' },
                    { label: 'Touring', desc: 'Bikepacking jarak jauh & lintas pulau', cat: 'touring', tag: '04' },
                    { label: 'Leisure', desc: 'Gowes santai kafe & rekreasi kota', cat: 'leisure', tag: '05' },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => setActiveTab('routes')}
                      className="bg-white p-5 border border-[#0A0A0A]/15 hover:border-[#0A0A0A] hover:bg-[#8BFF00] transition-all cursor-pointer group"
                    >
                      <span className="inline-flex items-center justify-center w-8 h-8 bg-[#0A0A0A] text-[#8BFF00] font-mono text-xs font-bold mb-3">
                        {item.tag}
                      </span>
                      <h3 className="text-base font-bold text-[#0A0A0A] mb-1">
                        {item.label}
                      </h3>
                      <p className="text-[11px] font-mono text-[#525252] group-hover:text-[#0A0A0A] leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

          </div>
        )}

        {/* ========================================================
            TAB 2: JUAL BELI / MARKETPLACE (KATALOG PRODUK TUGAS 6)
            ======================================================== */}
        {activeTab === 'marketplace' && (
          <div className="py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              {/* Breadcrumb */}
              <nav className="flex items-center gap-2 text-xs font-mono text-[#525252] mb-6">
                <button
                  onClick={() => setActiveTab('beranda')}
                  className="hover:text-[#0A0A0A] cursor-pointer"
                >
                  Beranda
                </button>
                <span>/</span>
                <span className="text-[#0A0A0A] font-bold">Jual Beli</span>
              </nav>

              {/* Page Title */}
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 bg-[#8BFF00] p-8 border border-[#0A0A0A]/15">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-[#0A0A0A] uppercase mb-2">
                    <span>Lapak Komunitas</span>
                    <span aria-hidden="true">·</span>
                    <span>Jual Beli Perlengkapan Gowes</span>
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-bold text-[#0A0A0A] tracking-tight mb-3">
                    Lapak Jual Beli PedalRaya
                  </h1>
                  <p className="text-sm font-mono text-[#0A0A0A]/80 max-w-2xl leading-relaxed">
                    Cari sepeda, komponen, apparel, dan aksesori dari sesama pesepeda. Transaksi langsung dengan penjual, disarankan bertemu di titik ramah pesepeda.
                  </p>
                </div>
                <button
                  onClick={() => setIsAddProductOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 font-mono font-bold text-sm text-white bg-[#0A0A0A] hover:bg-white hover:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
                >
                  + Pasang Iklan Gratis
                </button>
              </div>

              {/* KOMPONEN RINGKASAN JUMLAH DATA: MarketplaceStats */}
              <MarketplaceStats
                products={products}
                onOpenAddModal={() => setIsAddProductOpen(true)}
                onResetData={handleResetProducts}
              />

              {/* KOMPONEN DAFTAR DATA: MarketplaceList (uses ProductCard & conditional rendering) */}
              <MarketplaceList
                products={products}
                onSelectProduct={setSelectedProduct}
                onDeleteProduct={handleDeleteProduct}
                onOpenAddModal={() => setIsAddProductOpen(true)}
                onResetData={handleResetProducts}
                favorites={favoriteProducts}
                onToggleFavorite={handleToggleFavoriteProduct}
              />

            </div>
          </div>
        )}

        {/* ========================================================
            TAB 3: EKSPLORASI RUTE
            ======================================================== */}
        {activeTab === 'routes' && (
          <div className="py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              <nav className="flex items-center gap-2 text-xs font-mono text-[#525252] mb-6">
                <button
                  onClick={() => setActiveTab('beranda')}
                  className="hover:text-[#0A0A0A] cursor-pointer"
                >
                  Beranda
                </button>
                <span>/</span>
                <span className="text-[#0A0A0A] font-bold">Eksplorasi Rute</span>
              </nav>

              <div className="mb-8 bg-[#8BFF00] p-8 border border-[#0A0A0A]/15">
                <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-[#0A0A0A] uppercase mb-2">
                  <span>Koleksi Rute Terverifikasi</span>
                  <span aria-hidden="true">·</span>
                  <span>Outdoor &amp; Nature</span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-bold text-[#0A0A0A] tracking-tight mb-3">
                  Eksplorasi Rute Bersepeda
                </h1>
                <p className="text-sm font-mono text-[#0A0A0A]/80 max-w-2xl leading-relaxed">
                  Pilih jalur petualangan berdasarkan disiplin sepeda Anda. Setiap rute dilengkapi dengan estimasi waktu, profil ketinggian, kondisi aspal/tanah, dan rekomendasi pengalaman.
                </p>
              </div>

              {/* RouteStats component */}
              <RouteStats
                routes={routes}
                onOpenAddModal={handleOpenAddRoute}
                onResetData={handleResetRoutes}
              />

              {/* RouteList component */}
              <RouteList
                routes={routes}
                onSelectRoute={setSelectedRoute}
                onEditRoute={(route) => setIsEditingRoute(route)}
                onDeleteRoute={handleDeleteRoute}
                onOpenAddModal={handleOpenAddRoute}
                onResetData={handleResetRoutes}
                favorites={favoriteRoutes}
                onToggleFavorite={handleToggleFavoriteRoute}
              />

            </div>
          </div>
        )}

        {/* ========================================================
            TAB 4: KOMUNITAS PESEPEDA
            ======================================================== */}
        {activeTab === 'community' && (
          <div className="py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <CommunitySection />
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 5: EVENT & AGENDA
            ======================================================== */}
        {activeTab === 'events' && (
          <div className="py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <EventsSection />
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 6: TITIK PESPEDA (SPOTS)
            ======================================================== */}
        {activeTab === 'spots' && (
          <div className="py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <SpotsSection />
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 7: PUSAT KESELAMATAN
            ======================================================== */}
        {activeTab === 'safety' && (
          <div className="py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <SafetySection />
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 8: TENTANG PEDALRAYA
            ======================================================== */}
        {activeTab === 'about' && (
          <div className="py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <AboutSection onExploreRoutes={() => setActiveTab('routes')} />
            </div>
          </div>
        )}

      </main>

      {/* Detail Modals */}
      {selectedRoute && (
        <RouteDetailModal
          route={selectedRoute}
          onClose={() => setSelectedRoute(null)}
          onEditRoute={(route) => setIsEditingRoute(route)}
        />
      )}

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {/* Controlled Component Forms */}
      {/* Tambah Rute Baru (POST) */}
      {isAddRouteOpen && (
        <RouteForm
          onAddRoute={handleAddRoute}
          onClose={() => setIsAddRouteOpen(false)}
        />
      )}

      {/* Edit Rute (PATCH) */}
      {isEditingRoute && (
        <RouteForm
          initialData={isEditingRoute}
          onUpdateRoute={handleUpdateRoute}
          onClose={() => setIsEditingRoute(null)}
        />
      )}

      {isAddProductOpen && (
        <MarketplaceForm
          onAddProduct={handleAddProduct}
          onClose={() => setIsAddProductOpen(false)}
        />
      )}

      {/* Modal Login / Registrasi (JWT Auth) */}
      {isAuthModalOpen && (
        <AuthModal
          onClose={() => setIsAuthModalOpen(false)}
          onAuthSuccess={handleAuthSuccess}
        />
      )}

      <AiChatWidget
        key={currentUser?.id ?? 'signed-out'}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* Footer */}
      <Footer setActiveTab={setActiveTab} />

    </div>
  );
}
