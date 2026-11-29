import React, { useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import type { AbsensiSiswa, ProfilSekolah, Siswa, WaliKelasAssignment } from '../types';
import { generateAbsensiPdf, sortAlphabetically } from '../utils/helpers';

interface GuruCetakAbsenProps {
  waliAssignment: WaliKelasAssignment;
  profil: ProfilSekolah;
  siswa: Siswa[];
  absensi: AbsensiSiswa[];
}

export const GuruCetakAbsen: React.FC<GuruCetakAbsenProps> = ({
  waliAssignment,
  profil,
  siswa,
  absensi,
}) => {
  const [filterKelas, setFilterKelas] = useState(waliAssignment.kelas);
  const [periodeMode, setPeriodeMode] = useState<'mingguan' | 'bulanan'>('bulanan');
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [selectedWeekStart, setSelectedWeekStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().slice(0, 10);
  });
  const [filterSiswaId, setFilterSiswaId] = useState('');

  const classStudents = useMemo(() => {
    return sortAlphabetically(
      siswa.filter((s) => s.kelas === filterKelas),
      (s) => s.namaSiswa
    );
  }, [siswa, filterKelas]);

  const filteredRecords = useMemo(() => {
    return absensi.filter((a) => {
      if (a.kelas !== filterKelas) return false;
      if (periodeMode === 'bulanan') {
        return a.tanggal.startsWith(selectedMonth);
      }
      const start = new Date(selectedWeekStart);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      const t = new Date(a.tanggal);
      return t >= start && t <= end;
    });
  }, [absensi, filterKelas, periodeMode, selectedMonth, selectedWeekStart]);

  const recapRows = useMemo(() => {
    const baseStudents = filterSiswaId
      ? classStudents.filter((s) => s.id === filterSiswaId)
      : classStudents;

    return baseStudents.map((st, idx) => {
      const logs = filteredRecords.filter((r) => r.siswaId === st.id);
      return {
        no: idx + 1,
        siswaId: st.id,
        namaSiswa: st.namaSiswa,
        hadir: logs.filter((l) => l.status === 'Hadir').length,
        sakit: logs.filter((l) => l.status === 'Sakit').length,
        ijin: logs.filter((l) => l.status === 'Ijin').length,
        alpha: logs.filter((l) => l.status === 'Alpha').length,
      };
    });
  }, [classStudents, filterSiswaId, filteredRecords]);

  const periodeLabel =
    periodeMode === 'bulanan'
      ? `Bulanan (${selectedMonth})`
      : `Mingguan (Mulai ${selectedWeekStart})`;

  const handlePrintPdf = () => {
    generateAbsensiPdf({
      profil,
      kelas: filterKelas,
      periodeLabel,
      waliKelasNama: waliAssignment.namaGuru,
      rows: recapRows,
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Cetak Absen Siswa (Wali Kelas)</h2>
            <p className="text-xs text-slate-500 mt-1">
              Rekap absensi mingguan atau bulanan dengan filter kelas &amp; nama siswa, lengkap dengan tanda tangan Kepala Sekolah otomatis.
            </p>
          </div>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap self-start"
          >
            <Printer className="w-4 h-4" />
            Cetak Absensi (Format PDF)
          </button>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Kelas</label>
            <input
              type="text"
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              readOnly
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-indigo-700"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Rekap Periode
            </label>
            <select
              value={periodeMode}
              onChange={(e) => setPeriodeMode(e.target.value as 'mingguan' | 'bulanan')}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
            >
              <option value="bulanan">Bulanan</option>
              <option value="mingguan">Mingguan</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              {periodeMode === 'bulanan' ? 'Pilih Bulan' : 'Mulai Minggu Tanggal'}
            </label>
            {periodeMode === 'bulanan' ? (
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-mono-num"
              />
            ) : (
              <input
                type="date"
                value={selectedWeekStart}
                onChange={(e) => setSelectedWeekStart(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-mono-num"
              />
            )}
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Filter Nama Siswa
            </label>
            <select
              value={filterSiswaId}
              onChange={(e) => setFilterSiswaId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
            >
              <option value="">Seluruh Siswa ({classStudents.length})</option>
              {classStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.namaSiswa}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 w-14 text-center">No</th>
                <th className="py-3 px-4">Nama Siswa</th>
                <th className="py-3 px-4 text-center w-24">H (Hadir)</th>
                <th className="py-3 px-4 text-center w-24">S (Sakit)</th>
                <th className="py-3 px-4 text-center w-24">I (Ijin)</th>
                <th className="py-3 px-4 text-center w-24">A (Alpha)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recapRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Tidak ada data siswa untuk ditampilkan.
                  </td>
                </tr>
              ) : (
                recapRows.map((row) => (
                  <tr key={row.siswaId} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-center font-mono-num text-xs text-slate-500">
                      {row.no}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">{row.namaSiswa}</td>
                    <td className="py-3 px-4 text-center font-mono-num font-semibold text-emerald-700">
                      {row.hadir}
                    </td>
                    <td className="py-3 px-4 text-center font-mono-num font-semibold text-amber-700">
                      {row.sakit}
                    </td>
                    <td className="py-3 px-4 text-center font-mono-num font-semibold text-sky-700">
                      {row.ijin}
                    </td>
                    <td className="py-3 px-4 text-center font-mono-num font-semibold text-rose-700">
                      {row.alpha}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Automatic Principal Signature Preview */}
        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-slate-700">
          <div>
            <p>Mengetahui,</p>
            <p className="font-semibold text-slate-900">Kepala Sekolah {profil.namaSekolah}</p>
            <div className="mt-10 font-bold text-slate-900 text-sm">
              {profil.namaKepalaSekolah || 'Belum diisi di Setting Profil'}
            </div>
            <p className="font-mono-num text-slate-500">NUPTK. {profil.nuptk || '-'}</p>
          </div>
          <div className="sm:text-right">
            <p>Wali Kelas {filterKelas},</p>
            <div className="mt-12 font-bold text-slate-900 text-sm">{waliAssignment.namaGuru}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
