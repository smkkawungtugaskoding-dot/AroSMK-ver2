import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, RefreshCw, ShieldCheck, UserPlus, LogIn } from 'lucide-react';
import type { ProfilSekolah, UserRole } from '../types';
import { SchoolLogo } from './SchoolLogo';

interface LoginViewProps {
  profil: ProfilSekolah;
  onLoginSuccess: (payload: {
    user: { id: string; nama: string; role: UserRole; username: string };
    loginAt: string;
  }) => void;
}

function generateCaptchaCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 5; i += 1) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export const LoginView: React.FC<LoginViewProps> = ({ profil, onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login states — always initialized empty
  const [role, setRole] = useState<UserRole>('admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Register states
  const [regNama, setRegNama] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('guru');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Captcha
  const [captchaCode, setCaptchaCode] = useState<string>(() => generateCaptchaCode());
  const [captchaInput, setCaptchaInput] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Feedback
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Ensure fields stay empty whenever switching between login/register or mounting
  useEffect(() => {
    setUsername('');
    setPassword('');
    setCaptchaInput('');
    setErrorMsg('');
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle distortion lines
    for (let i = 0; i < 4; i += 1) {
      ctx.strokeStyle = i % 2 === 0 ? '#CBD5E1' : '#C7D2FE';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }

    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    const chars = captchaCode.split('');
    chars.forEach((char, idx) => {
      ctx.save();
      const x = 18 + idx * 24;
      const y = canvas.height / 2 + (idx % 2 === 0 ? -2 : 2);
      ctx.translate(x, y);
      ctx.rotate((idx % 2 === 0 ? 1 : -1) * 0.08);
      ctx.fillStyle = idx % 2 === 0 ? '#312E81' : '#0F172A';
      ctx.fillText(char, 0, 0);
      ctx.restore();
    });
  }, [captchaCode, mode]);

  const refreshCaptcha = () => {
    setCaptchaCode(generateCaptchaCode());
    setCaptchaInput('');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setErrorMsg('Kode Captcha tidak sesuai. Silakan periksa kembali.');
      refreshCaptcha();
      return;
    }

    if (!username.trim() || !password) {
      setErrorMsg('Username dan password wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Gagal masuk ke sistem.');
        refreshCaptcha();
        return;
      }
      // Clear credentials before leaving login view
      setUsername('');
      setPassword('');
      setCaptchaInput('');
      onLoginSuccess(data);
    } catch {
      setErrorMsg('Terjadi gangguan koneksi ke server.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setErrorMsg('Kode Captcha tidak sesuai. Silakan periksa kembali.');
      refreshCaptcha();
      return;
    }

    if (!regNama.trim() || !regUsername.trim() || !regPassword) {
      setErrorMsg('Nama lengkap, username, dan password wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama: regNama.trim(),
          role: regRole,
          username: regUsername.trim(),
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Pendaftaran gagal.');
        refreshCaptcha();
        return;
      }

      // Reset all fields & return to clean empty Login screen
      setRegNama('');
      setRegUsername('');
      setRegPassword('');
      setUsername('');
      setPassword('');
      setCaptchaInput('');
      refreshCaptcha();
      setMode('login');
      setSuccessMsg('Akun baru berhasil disimpan. Silakan masuk dengan username dan password Anda.');
    } catch {
      setErrorMsg('Terjadi gangguan koneksi ke server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-7 sm:p-8">
          <div className="flex flex-col items-center text-center mb-6 pb-5 border-b border-slate-100">
            <SchoolLogo
              logoBase64={profil.logoBase64}
              schoolName={profil.namaSekolah}
              sizeClass="w-16 h-16"
            />
            <h1 className="text-xl font-bold text-slate-900 tracking-tight mt-3">AroSMK</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {profil.namaSekolah || 'Aplikasi Rapor Online SMK'}
            </p>
          </div>

          <div className="mb-5">
            <h3 className="text-base font-bold text-slate-900">
              {mode === 'login' ? 'Masuk ke Akun Anda' : 'Daftar Pengguna Baru'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {mode === 'login'
                ? 'Pilih role dan masukkan kredensial yang telah terdaftar.'
                : 'Buat akun Admin atau Guru baru untuk mengakses AroSMK.'}
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
              {successMsg}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} autoComplete="off" className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Masuk Sebagai (Role)
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                  <option value="admin">Admin</option>
                  <option value="guru">Guru</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  name="arosmk_login_user"
                  autoComplete="off"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username terdaftar"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="arosmk_login_pass"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Lihat atau sembunyikan password"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Captcha */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                    Verifikasi Keamanan (Captcha)
                  </span>
                  <button
                    type="button"
                    onClick={refreshCaptcha}
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-medium inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Acak Kode
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <canvas
                    ref={canvasRef}
                    width={145}
                    height={40}
                    className="rounded-lg border border-slate-200 shrink-0"
                  />
                  <input
                    type="text"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    placeholder="Ketik kode di samping"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-mono-num uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-lg text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                {loading ? 'Memverifikasi...' : 'Masuk ke AroSMK'}
              </button>

              <div className="pt-2 flex items-center justify-between text-xs text-slate-600">
                <span>Belum punya akun?</span>
                <button
                  type="button"
                  onClick={() => {
                    setSuccessMsg('');
                    refreshCaptcha();
                    setMode('register');
                  }}
                  className="text-indigo-600 hover:text-indigo-700 font-semibold inline-flex items-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Daftar Baru
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} autoComplete="off" className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Nama Lengkap & Gelar
                  </label>
                  <input
                    type="text"
                    value={regNama}
                    onChange={(e) => setRegNama(e.target.value)}
                    placeholder="Contoh: Budi Santoso, S.Kom."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Role Pengguna
                  </label>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as UserRole)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    <option value="guru">Guru</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Username Baru
                </label>
                <input
                  type="text"
                  autoComplete="off"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="Buat username"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Password Baru
                </label>
                <div className="relative">
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Buat password"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword((prev) => !prev)}
                    aria-label="Lihat atau sembunyikan password"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                    Verifikasi Keamanan (Captcha)
                  </span>
                  <button
                    type="button"
                    onClick={refreshCaptcha}
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-medium inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Acak Kode
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <canvas
                    ref={canvasRef}
                    width={145}
                    height={40}
                    className="rounded-lg border border-slate-200 shrink-0"
                  />
                  <input
                    type="text"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    placeholder="Ketik kode di samping"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-mono-num uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-lg text-sm font-semibold transition-colors"
              >
                {loading ? 'Menyimpan...' : 'Simpan & Daftar Baru'}
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    refreshCaptcha();
                    setMode('login');
                  }}
                  className="text-xs text-slate-600 hover:text-indigo-600 font-medium"
                >
                  Sudah punya akun? Kembali ke Halaman Login
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
