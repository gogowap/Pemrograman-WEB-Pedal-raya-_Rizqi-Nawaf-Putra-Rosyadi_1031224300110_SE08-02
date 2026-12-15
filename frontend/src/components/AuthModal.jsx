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
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-[#0A0A0A]/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white p-6 sm:p-8 max-w-md w-full border-2 border-[#0A0A0A] shadow-2xl relative my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#0A0A0A]/15 mb-6">
          <div>
            <span className="text-[11px] font-mono font-bold bg-[#8BFF00] text-[#0A0A0A] px-2 py-0.5 uppercase tracking-wider inline-block mb-1">
              JWT Authentication
            </span>
            <h2 className="text-2xl font-bold text-[#0A0A0A]">
              {mode === 'login' ? 'Masuk ke PedalRaya' : 'Daftar Akun Baru'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 bg-[#F4F4F4] hover:bg-[#8BFF00] text-[#0A0A0A] flex items-center justify-center transition-colors cursor-pointer font-bold"
            aria-label="Tutup modal"
          >
            ✕
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-2 mb-6 bg-[#F4F4F4] p-1 border border-[#0A0A0A]/15">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`py-2 font-mono text-xs font-bold transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-[#0A0A0A] text-[#8BFF00]'
                : 'text-[#525252] hover:text-[#0A0A0A]'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`py-2 font-mono text-xs font-bold transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-[#0A0A0A] text-[#8BFF00]'
                : 'text-[#525252] hover:text-[#0A0A0A]'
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
                className="w-full px-4 py-2.5 border border-[#0A0A0A]/25 bg-[#F4F4F4] text-sm focus:bg-white focus:outline-none focus:border-[#0A0A0A]"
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
              className="w-full px-4 py-2.5 border border-[#0A0A0A]/25 bg-[#F4F4F4] text-sm focus:bg-white focus:outline-none focus:border-[#0A0A0A]"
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
              className="w-full px-4 py-2.5 border border-[#0A0A0A]/25 bg-[#F4F4F4] text-sm focus:bg-white focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 font-mono text-sm font-bold text-white bg-[#0A0A0A] hover:bg-[#8BFF00] hover:text-[#0A0A0A] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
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
