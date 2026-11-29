import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Printer,
  Settings,
  UserCheck,
  Users,
} from 'lucide-react';
import type {
  DatabaseState,
  ProfilSekolah,
  SpreadsheetSyncConfig,
  UserRole,
} from './types';
import { updateDocumentFavicon } from './utils/helpers';
import { LoginView } from './components/LoginView';
import { SchoolLogo } from './components/SchoolLogo';
import { DashboardPanel } from './components/DashboardPanel';
import { AdminSiswa } from './components/AdminSiswa';
import { AdminGuru } from './components/AdminGuru';
import { AdminGuruMapel } from './components/AdminGuruMapel';
import { AdminWaliKelas } from './components/AdminWaliKelas';
import { AdminProfil } from './components/AdminProfil';
import { GuruJurnal } from './components/GuruJurnal';
import { GuruPenilaian } from './components/GuruPenilaian';
import { GuruAbsensi } from './components/GuruAbsensi';
import { GuruCetakAbsen } from './components/GuruCetakAbsen';
import { GuruCetakRapor } from './components/GuruCetakRapor';

type AdminMenu = 'dashboard' | 'siswa' | 'guru' | 'guru_mapel' | 'wali_kelas' | 'profil';
type GuruMenu = 'dashboard' | 'jurnal' | 'penilaian' | 'absensi' | 'cetak_absen' | 'cetak_rapor';

interface SessionUser {
  id: string;
  nama: string;
  role: UserRole;
  username: string;
  loginAt: string;
}

const DEFAULT_PROFIL: ProfilSekolah = {
  namaSekolah: 'SMK Negeri 1 Nusantara',
  namaKepalaSekolah: '',
  nuptk: '',
  npsn: '',
  akreditasi: 'A',
  kurikulum: 'Kurikulum Merdeka',
  kodePos: '',
  alamatSekolah: '',
  telp: '',
  logoBase64: '',
};

export default function App() {
  const [db, setDb] = useState<DatabaseState | null>(null);
  const [profilBootstrap, setProfilBootstrap] = useState<ProfilSekolah>(DEFAULT_PROFIL);
  const [session, setSession] = useState<SessionUser | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [adminMenu, setAdminMenu] = useState<AdminMenu>('dashboard');
  const [guruMenu, setGuruMenu] = useState<GuruMenu>('dashboard');
  const [loading, setLoading] = useState<boolean>(true);

  const loadFullState = useCallback(async () => {
    const res = await fetch('/api/state');
    const data = (await res.json()) as DatabaseState;
    setDb(data);
    setProfilBootstrap(data.profil);
    updateDocumentFavicon(data.profil?.logoBase64);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/bootstrap');
        const data = (await res.json()) as { profil: ProfilSekolah };
        if (active && data.profil) {
          setProfilBootstrap(data.profil);
          updateDocumentFavicon(data.profil.logoBase64);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleLoginSuccess = async (payload: {
    user: { id: string; nama: string; role: UserRole; username: string };
    loginAt: string;
  }) => {
    await loadFullState();
    setSession({
      ...payload.user,
      loginAt: payload.loginAt,
    });
    setAdminMenu('dashboard');
    setGuruMenu('dashboard');
    setSidebarOpen(true);
  };

  const handleLogout = () => {
    setSession(null);
    setAdminMenu('dashboard');
    setGuruMenu('dashboard');
  };

  const saveCollection = async <K extends keyof DatabaseState>(
    name: K,
    items: DatabaseState[K]
  ) => {
    setDb((prev) => (prev ? { ...prev, [name]: items } : prev));
    const res = await fetch(`/api/collection/${String(name)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    });
    const data = (await res.json()) as { syncConfig?: SpreadsheetSyncConfig };
    if (data.syncConfig) {
      setDb((prev) => (prev ? { ...prev, syncConfig: data.syncConfig } : prev));
    }
  };

  const saveProfil = async (nextProfil: ProfilSekolah) => {
    setProfilBootstrap(nextProfil);
    setDb((prev) => (prev ? { ...prev, profil: nextProfil } : prev));
    updateDocumentFavicon(nextProfil.logoBase64);
    const res = await fetch('/api/profil', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nextProfil),
    });
    const data = (await res.json()) as { syncConfig?: SpreadsheetSyncConfig };
    if (data.syncConfig) {
      setDb((prev) => (prev ? { ...prev, syncConfig: data.syncConfig } : prev));
    }
  };

  const activeProfil = db?.profil || profilBootstrap;

  // Check if logged-in guru is assigned as Wali Kelas in Admin
  const waliAssignment = useMemo(() => {
    if (!session || session.role !== 'guru' || !db) return undefined;
    return db.waliKelas.find(
      (w) => w.namaGuru.trim().toLowerCase() === session.nama.trim().toLowerCase()
    );
  }, [session, db]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center text-sm text-slate-500">
        Memuat Aplikasi Rapor Online SMK...
      </div>
    );
  }

  if (!session || !db) {
    return <LoginView profil={activeProfil} onLoginSuccess={handleLoginSuccess} />;
  }

  const adminNavItems: Array<{ id: AdminMenu; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'siswa', label: 'Siswa', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'guru', label: 'Guru', icon: <Users className="w-4 h-4" /> },
    { id: 'guru_mapel', label: 'Guru Mata Pelajaran', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'wali_kelas', label: 'Wali Kelas', icon: <UserCheck className="w-4 h-4" /> },
    { id: 'profil', label: 'Setting Profil', icon: <Settings className="w-4 h-4" /> },
  ];

  const guruNavItems: Array<{
    id: GuruMenu;
    label: string;
    icon: React.ReactNode;
    waliOnly?: boolean;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'jurnal', label: 'Jurnal Pembelajaran', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'penilaian', label: 'Data Penilaian', icon: <ClipboardCheck className="w-4 h-4" /> },
    {
      id: 'absensi',
      label: 'Absensi',
      icon: <CalendarCheck className="w-4 h-4" />,
      waliOnly: true,
    },
    {
      id: 'cetak_absen',
      label: 'Cetak Absensi',
      icon: <Printer className="w-4 h-4" />,
      waliOnly: true,
    },
    {
      id: 'cetak_rapor',
      label: 'Cetak Rapor',
      icon: <FileSpreadsheet className="w-4 h-4" />,
      waliOnly: true,
    },
  ];

  const visibleGuruNav = guruNavItems.filter(
    (item) => !item.waliOnly || Boolean(waliAssignment)
  );

  const currentTitle =
    session.role === 'admin'
      ? adminNavItems.find((n) => n.id === adminMenu)?.label || 'Dashboard'
      : visibleGuruNav.find((n) => n.id === guruMenu)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/35 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen bg-white border-r border-slate-200 flex flex-col justify-between transition-all duration-200 overflow-hidden shrink-0 ${
          sidebarOpen
            ? 'w-64 translate-x-0'
            : 'w-64 -translate-x-full lg:translate-x-0 lg:w-[72px]'
        }`}
      >
        <div className="flex flex-col h-full w-full">
          {/* Brand + 3-Line Toggle Button Inside Sidebar */}
          <div
            className={`p-4 border-b border-slate-100 flex items-center ${
              sidebarOpen ? 'justify-between gap-2.5' : 'justify-center'
            }`}
          >
            {sidebarOpen && (
              <div className="flex items-center gap-3 min-w-0">
                <SchoolLogo
                  logoBase64={activeProfil.logoBase64}
                  schoolName={activeProfil.namaSekolah}
                  sizeClass="w-10 h-10"
                />
                <div className="min-w-0">
                  <div className="text-base font-bold text-slate-900 truncate">AroSMK</div>
                  <div className="text-xs text-slate-500 truncate">
                    {activeProfil.namaSekolah || 'Rapor Online SMK'}
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label={sidebarOpen ? 'Tutup sidebar' : 'Buka sidebar'}
              title={sidebarOpen ? 'Tutup Sidebar' : 'Buka Sidebar'}
              className="p-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 shrink-0 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* Logged-in Teacher / Admin Identity in Sidebar */}
          {sidebarOpen && (
            <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-100">
              <div className="text-[11px] text-slate-500">
                {session.role === 'admin' ? 'Administrator' : 'Nama Guru Login'}
              </div>
              <div className="text-sm font-bold text-slate-900 truncate mt-0.5">
                {session.nama}
              </div>
              {session.role === 'guru' && (
                <div className="text-[11px] text-indigo-700 font-medium mt-0.5 truncate">
                  {waliAssignment ? `Wali Kelas ${waliAssignment.kelas}` : 'Guru Mata Pelajaran'}
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {session.role === 'admin'
              ? adminNavItems.map((item) => {
                  const active = adminMenu === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={item.label}
                      onClick={() => {
                        setAdminMenu(item.id);
                        if (window.innerWidth < 1024) setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center ${
                        sidebarOpen ? 'gap-3 px-3.5' : 'justify-center px-2'
                      } py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-indigo-50 text-indigo-700 font-semibold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="shrink-0">{item.icon}</span>
                      {sidebarOpen && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })
              : visibleGuruNav.map((item) => {
                  const active = guruMenu === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={item.label}
                      onClick={() => {
                        setGuruMenu(item.id);
                        if (window.innerWidth < 1024) setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center ${
                        sidebarOpen ? 'gap-3 px-3.5' : 'justify-center px-2'
                      } py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-indigo-50 text-indigo-700 font-semibold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="shrink-0">{item.icon}</span>
                      {sidebarOpen && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
          </nav>

          {/* Exit Button */}
          <div className="p-3 border-t border-slate-100">
            <button
              type="button"
              title="Keluar Aplikasi"
              onClick={handleLogout}
              className={`w-full flex items-center ${
                sidebarOpen ? 'gap-3 px-3.5' : 'justify-center px-2'
              } py-2.5 rounded-xl text-sm font-semibold text-rose-700 bg-rose-50/70 hover:bg-rose-100 transition-colors whitespace-nowrap`}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Keluar Aplikasi</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar with 3-line Hamburger Sidebar Toggle */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Buka atau tutup sidebar"
              className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shrink-0 lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">{currentTitle}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-500">
              {session.nama} · {session.role === 'admin' ? 'Admin' : 'Guru'}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {session.role === 'admin' ? (
            <>
              {adminMenu === 'dashboard' && (
                <DashboardPanel
                  userName={session.nama}
                  userRole="admin"
                  loginAt={session.loginAt}
                  profil={activeProfil}
                  siswa={db.siswa}
                  guru={db.guru}
                />
              )}
              {adminMenu === 'siswa' && (
                <AdminSiswa
                  siswa={db.siswa}
                  onSaveSiswa={(items) => saveCollection('siswa', items)}
                />
              )}
              {adminMenu === 'guru' && (
                <AdminGuru
                  guru={db.guru}
                  onSaveGuru={(items) => saveCollection('guru', items)}
                />
              )}
              {adminMenu === 'guru_mapel' && (
                <AdminGuruMapel
                  guru={db.guru}
                  siswa={db.siswa}
                  mapel={db.mapel}
                  kelasRombel={db.kelasRombel}
                  guruMapel={db.guruMapel}
                  onSaveMapel={(items) => saveCollection('mapel', items)}
                  onSaveKelasRombel={(items) => saveCollection('kelasRombel', items)}
                  onSaveGuruMapel={(items) => saveCollection('guruMapel', items)}
                />
              )}
              {adminMenu === 'wali_kelas' && (
                <AdminWaliKelas
                  guru={db.guru}
                  kelasRombel={db.kelasRombel}
                  waliKelas={db.waliKelas}
                  onSaveGuru={(items) => saveCollection('guru', items)}
                  onSaveKelasRombel={(items) => saveCollection('kelasRombel', items)}
                  onSaveWaliKelas={(items) => saveCollection('waliKelas', items)}
                />
              )}
              {adminMenu === 'profil' && (
                <AdminProfil
                  profil={activeProfil}
                  syncConfig={db.syncConfig}
                  onSaveProfil={saveProfil}
                  onSyncConfigChange={(cfg) =>
                    setDb((prev) => (prev ? { ...prev, syncConfig: cfg } : prev))
                  }
                  onFullStatePulled={(nextState) => {
                    setDb(nextState);
                    setProfilBootstrap(nextState.profil);
                    updateDocumentFavicon(nextState.profil?.logoBase64);
                  }}
                />
              )}
            </>
          ) : (
            <>
              {guruMenu === 'dashboard' && (
                <DashboardPanel
                  userName={session.nama}
                  userRole="guru"
                  loginAt={session.loginAt}
                  profil={activeProfil}
                  siswa={db.siswa}
                  guru={db.guru}
                />
              )}
              {guruMenu === 'jurnal' && (
                <GuruJurnal
                  guruName={session.nama}
                  guruId={session.id}
                  jurnal={db.jurnal}
                  siswa={db.siswa}
                  guruMapel={db.guruMapel}
                  onSaveJurnal={(items) => saveCollection('jurnal', items)}
                />
              )}
              {guruMenu === 'penilaian' && (
                <GuruPenilaian
                  guruName={session.nama}
                  profil={activeProfil}
                  siswa={db.siswa}
                  guruMapel={db.guruMapel}
                  waliKelas={db.waliKelas}
                  kktpList={db.kktp}
                  nilaiList={db.nilai}
                  onSaveKktp={(items) => saveCollection('kktp', items)}
                  onSaveNilai={(items) => saveCollection('nilai', items)}
                />
              )}
              {guruMenu === 'absensi' && waliAssignment && (
                <GuruAbsensi
                  waliAssignment={waliAssignment}
                  siswa={db.siswa}
                  absensi={db.absensi}
                  onSaveAbsensi={(items) => saveCollection('absensi', items)}
                />
              )}
              {guruMenu === 'cetak_absen' && waliAssignment && (
                <GuruCetakAbsen
                  waliAssignment={waliAssignment}
                  profil={activeProfil}
                  siswa={db.siswa}
                  absensi={db.absensi}
                />
              )}
              {guruMenu === 'cetak_rapor' && waliAssignment && (
                <GuruCetakRapor
                  waliAssignment={waliAssignment}
                  profil={activeProfil}
                  siswa={db.siswa}
                  guruMapel={db.guruMapel}
                  nilai={db.nilai}
                  absensi={db.absensi}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
