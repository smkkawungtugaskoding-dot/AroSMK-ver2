import React, { useMemo } from 'react';
import type { Guru, ProfilSekolah, Siswa, UserRole } from '../types';
import { formatLoginTime } from '../utils/helpers';

interface DashboardPanelProps {
  userName: string;
  userRole: UserRole;
  loginAt: string;
  profil: ProfilSekolah;
  siswa: Siswa[];
  guru: Guru[];
}

const SOFT_BOX_PALETTES = [
  'bg-sky-50 border-sky-200 text-sky-900',
  'bg-emerald-50 border-emerald-200 text-emerald-900',
  'bg-violet-50 border-violet-200 text-violet-900',
  'bg-amber-50 border-amber-200 text-amber-900',
  'bg-rose-50 border-rose-200 text-rose-900',
  'bg-teal-50 border-teal-200 text-teal-900',
  'bg-indigo-50 border-indigo-200 text-indigo-900',
  'bg-orange-50 border-orange-200 text-orange-900',
];

export const DashboardPanel: React.FC<DashboardPanelProps> = ({
  userName,
  userRole,
  loginAt,
  profil,
  siswa,
  guru,
}) => {
  const stats = useMemo(() => {
    const classCounts = new Map<string, number>();
    const tingkatCounts = { X: 0, XI: 0, XII: 0 };
    const jurusanCounts = { AKL: 0, MP: 0, PPLG: 0 };
    let laki = 0;
    let perempuan = 0;

    siswa.forEach((s) => {
      classCounts.set(s.kelas, (classCounts.get(s.kelas) || 0) + 1);
      if (s.tingkat in tingkatCounts) {
        tingkatCounts[s.tingkat] += 1;
      }
      if (s.jurusan in jurusanCounts) {
        jurusanCounts[s.jurusan] += 1;
      }
      if (s.jenisKelamin === 'Laki-laki') laki += 1;
      else perempuan += 1;
    });

    const classEntries = Array.from(classCounts.entries()).sort((a, b) =>
      a[0].localeCompare(b[0], 'id')
    );

    return {
      totalSiswa: siswa.length,
      totalKelas: classEntries.length,
      totalGuru: guru.length,
      classEntries,
      tingkatCounts,
      jurusanCounts,
      laki,
      perempuan,
    };
  }, [siswa, guru]);

  const maxClassCount = Math.max(1, ...stats.classEntries.map(([, c]) => c));

  return (
    <div className="space-y-6">
      {/* Greeting & App Description */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 mb-1">
              {userRole === 'admin' ? 'Panel Administrator' : 'Panel Pendidik & Wali Kelas'} · Waktu Login: {formatLoginTime(loginAt)}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Hi, {userName}
            </h2>
          </div>
          <div className="text-left md:text-right text-xs text-slate-600">
            <div className="font-semibold text-slate-900 text-sm">
              {profil.namaSekolah || 'SMK'}
            </div>
            <div>
              {profil.kurikulum || 'Kurikulum Merdeka'} · Akreditasi {profil.akreditasi || 'A'}
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm text-slate-600 leading-relaxed max-w-4xl">
          Selamat datang di <strong className="text-slate-900">AroSMK (Aplikasi Rapor Online SMK)</strong>. Sistem ini menghubungkan pengelolaan data master siswa, guru, mata pelajaran, dan wali kelas secara otomatis dengan jurnal pembelajaran harian, penilaian sumatif &amp; asesmen guru, rekap absensi siswa, serta pencetakan rapor resmi berbasis database spreadsheet.
        </p>

        {/* Primary Summary KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100">
          <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100">
            <div className="text-xs text-indigo-700 font-medium">Total Data Siswa</div>
            <div className="text-2xl font-bold text-indigo-950 font-mono-num mt-1">
              {stats.totalSiswa}
            </div>
            <div className="text-xs text-indigo-700/80 mt-1">
              L: {stats.laki} · P: {stats.perempuan}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-100">
            <div className="text-xs text-emerald-700 font-medium">Jumlah Kelas Aktif</div>
            <div className="text-2xl font-bold text-emerald-950 font-mono-num mt-1">
              {stats.totalKelas}
            </div>
            <div className="text-xs text-emerald-700/80 mt-1">
              Tingkat X, XI, XII
            </div>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-100">
            <div className="text-xs text-amber-700 font-medium">Total Data Guru</div>
            <div className="text-2xl font-bold text-amber-950 font-mono-num mt-1">
              {stats.totalGuru}
            </div>
            <div className="text-xs text-amber-700/80 mt-1">
              Pendidik terdaftar
            </div>
          </div>

          <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-100">
            <div className="text-xs text-sky-700 font-medium">Kompetensi Keahlian</div>
            <div className="text-2xl font-bold text-sky-950 font-mono-num mt-1">
              3 Jurusan
            </div>
            <div className="text-xs text-sky-700/80 mt-1">
              AKL · MP · PPLG
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Class & Student Boxes with Random Soft Colors */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Rincian Jumlah Siswa per Kelas
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Terhubung langsung dengan data siswa pada menu Siswa.
            </p>
          </div>
          <span className="text-xs font-mono-num text-slate-500">
            {stats.classEntries.length} Rombel
          </span>
        </div>

        {stats.classEntries.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
            Belum ada data siswa. Tambahkan siswa melalui menu Siswa untuk menampilkan rincian kelas.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {stats.classEntries.map(([kelasNama, jumlah], index) => {
              const colorClass = SOFT_BOX_PALETTES[index % SOFT_BOX_PALETTES.length];
              return (
                <div
                  key={kelasNama}
                  className={`p-4 rounded-xl border ${colorClass} transition-transform duration-150 hover:-translate-y-0.5`}
                >
                  <div className="text-xs font-medium opacity-80">Kelas</div>
                  <div className="text-base font-bold mt-0.5 truncate">{kelasNama}</div>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="text-2xl font-bold font-mono-num">{jumlah}</span>
                    <span className="text-xs opacity-80">Siswa</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Statistics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Bar Chart by Class */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="text-base font-bold text-slate-900 mb-1">
            Statistik Data Siswa per Kelas
          </h3>
          <p className="text-xs text-slate-500 mb-5">
            Perbandingan jumlah peserta didik di setiap rombongan belajar.
          </p>

          {stats.classEntries.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">Belum ada data statistik kelas.</p>
          ) : (
            <div className="space-y-3.5">
              {stats.classEntries.map(([kelasNama, jumlah], idx) => {
                const pct = Math.round((jumlah / maxClassCount) * 100);
                const barColors = [
                  'bg-indigo-500',
                  'bg-emerald-500',
                  'bg-sky-500',
                  'bg-amber-500',
                  'bg-rose-500',
                  'bg-violet-500',
                ];
                return (
                  <div key={kelasNama} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{kelasNama}</span>
                      <span className="font-mono-num font-semibold text-slate-900">
                        {jumlah} siswa
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColors[idx % barColors.length]}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Distribution by Tingkat & Jurusan */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Statistik Tingkat &amp; Jurusan
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Distribusi siswa berdasarkan tingkat kelas dan konsentrasi keahlian.
            </p>

            <div className="grid grid-cols-3 gap-3 mb-5">
              {(['X', 'XI', 'XII'] as const).map((t) => (
                <div key={t} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                  <div className="text-xs text-slate-500">Kelas {t}</div>
                  <div className="text-xl font-bold font-mono-num text-slate-900 mt-1">
                    {stats.tingkatCounts[t]}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 pt-4 border-t border-slate-100">
              {([
                { code: 'AKL', label: 'Akuntansi dan Keuangan Lembaga', count: stats.jurusanCounts.AKL, color: 'bg-sky-500' },
                { code: 'MP', label: 'Manajemen Perkantoran', count: stats.jurusanCounts.MP, color: 'bg-amber-500' },
                { code: 'PPLG', label: 'Pengembangan Perangkat Lunak & Gim', count: stats.jurusanCounts.PPLG, color: 'bg-indigo-500' },
              ] as const).map((j) => {
                const pct =
                  stats.totalSiswa > 0 ? Math.round((j.count / stats.totalSiswa) * 100) : 0;
                return (
                  <div key={j.code} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-700 font-medium">
                        {j.code} <span className="text-slate-400">· {j.label}</span>
                      </span>
                      <span className="font-mono-num font-semibold text-slate-900">
                        {j.count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className={`h-full rounded-full ${j.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
