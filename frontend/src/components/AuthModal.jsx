import React, { useState } from 'react';
import { authApi } from '../services/authApi';

/**
 * AuthModal - Form login & registrasi dengan JWT Auth.
 * Setelah login berhasil, accessToken (JWT) disimpan di localStorage
 * lalu dipakai sebagai header "Authorization: Bearer <token>".
 */
export default function AuthModal({ onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    password: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!formData.email.trim() || !formData.password) {
      setErrorMsg('Email dan password wajib diisi.');
      return;
    }
    if (mode === 'register' && !formData.nama.trim()) {
      setErrorMsg('Nama wajib diisi untuk registrasi.');
      return;
    }
    if (mode === 'register' && formData.password.length < 6) {
      setErrorMsg('Password minimal 6 karakter.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'register') {
        await authApi.register({
          nama: formData.nama.trim(),
          email: formData.email.trim(),
          password: formData.password,
        });
        setSuccessMsg('Registrasi berhasil! Password tersimpan sebagai hash. Silakan login.');
        setMode('login');
        setFormData((prev) => ({ ...prev, password: '' }));
      } else {
        const data = await authApi.login({
          email: formData.email.trim(),
          password: formData.password,
        });
        onAuthSuccess(data.user);
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-[#183426]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-[#244B37]/15 shadow-2xl relative my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#244B37]/10 mb-6">
          <div>
            <span className="text-xs font-bold text-[#78916A] uppercase tracking-wider block mb-1">
              JWT Authentication
            </span>
            <h2 className="text-2xl font-extrabold text-[#183426]">
              {mode === 'login' ? 'Masuk ke PedalRaya' : 'Daftar Akun Baru'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#F6F4ED] hover:bg-[#244B37]/10 text-[#292D28] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            ✕
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-2 mb-6 bg-[#F6F4ED] p-1 rounded-xl">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mode === 'login'
                ? 'bg-[#244B37] text-white shadow-sm'
                : 'text-[#292D28]/70 hover:text-[#244B37]'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mode === 'register'
                ? 'bg-[#244B37] text-white shadow-sm'
                : 'text-[#292D28]/70 hover:text-[#244B37]'
            }`}
          >
            Daftar
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-[#292D28] uppercase tracking-wider mb-1">
                Nama Lengkap *
              </label>
              <input
                type="text"
                name="nama"
                value={formData.nama}
                onChange={handleChange}
                placeholder="Contoh: Rizqi Nawaf"
                className="w-full px-4 py-2.5 rounded-xl border border-[#244B37]/20 bg-[#F6F4ED]/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#244B37]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#292D28] uppercase tracking-wider mb-1">
              Email *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="nama@email.com"
              className="w-full px-4 py-2.5 rounded-xl border border-[#244B37]/20 bg-[#F6F4ED]/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#244B37]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#292D28] uppercase tracking-wider mb-1">
              Password *
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimal 6 karakter"
              className="w-full px-4 py-2.5 rounded-xl border border-[#244B37]/20 bg-[#F6F4ED]/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#244B37]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl text-sm font-bold text-white bg-[#244B37] hover:bg-[#183426] transition-all shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting
              ? 'Memproses...'
              : mode === 'login'
                ? 'Masuk & Terima JWT'
                : 'Daftar Akun'}
          </button>
        </form>

        <p className="mt-5 text-[11px] text-[#292D28]/60 text-center leading-relaxed">
          Password di-hash dengan bcrypt di server. Setelah login berhasil, server
          menerbitkan token JWT yang disimpan di browser dan dikirim sebagai{' '}
          <span className="font-mono font-bold">Authorization: Bearer ...</span>{' '}
          untuk mengakses endpoint privat.
        </p>
      </div>
    </div>
  );
}
