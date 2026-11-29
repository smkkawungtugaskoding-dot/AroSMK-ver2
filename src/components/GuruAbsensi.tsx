import React, { useEffect, useMemo, useState } from 'react';
import { Check, Save } from 'lucide-react';
import type { AbsensiSiswa, AbsensiStatus, Siswa, WaliKelasAssignment } from '../types';
import { sortAlphabetically } from '../utils/helpers';

interface GuruAbsensiProps {
  waliAssignment: WaliKelasAssignment;
  siswa: Siswa[];
  absensi: AbsensiSiswa[];
  onSaveAbsensi: (items: AbsensiSiswa[]) => Promise<void>;
}

const STATUS_OPTIONS: AbsensiStatus[] = ['Hadir', 'Sakit', 'Ijin', 'Alpha'];

export const GuruAbsensi: React.FC<GuruAbsensiProps> = ({
  waliAssignment,
  siswa,
  absensi,
  onSaveAbsensi,
}) => {
  const [tanggal, setTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedKelas, setSelectedKelas] = useState(waliAssignment.kelas);

  const classStudents = useMemo(() => {
    return sortAlphabetically(
      siswa.filter((s) => s.kelas === selectedKelas),
      (s) => s.namaSiswa
    );
  }, [siswa, selectedKelas]);

  const [draftRows, setDraftRows] = useState<
    Record<string, { status: AbsensiStatus; keterangan: string; saved: boolean }>
  >({});

  useEffect(() => {
    const next: Record<string, { status: AbsensiStatus; keterangan: string; saved: boolean }> = {};
    classStudents.forEach((st) => {
      const id = `${tanggal}__${selectedKelas}__${st.id}`;
      const existing = absensi.find((a) => a.id === id);
      next[st.id] = existing
        ? { status: existing.status, keterangan: existing.keterangan, saved: true }
        : { status: 'Hadir', keterangan: '-', saved: false };
    });
    setDraftRows(next);
  }, [classStudents, absensi, tanggal, selectedKelas]);

  const handleStatusChange = (siswaId: string, status: AbsensiStatus) => {
    setDraftRows((prev) => ({
      ...prev,
      [siswaId]: {
        ...(prev[siswaId] || { keterangan: '-' }),
        status,
        saved: false,
      },
    }));
  };

  const handleKetChange = (siswaId: string, keterangan: string) => {
    setDraftRows((prev) => ({
      ...prev,
      [siswaId]: {
        ...(prev[siswaId] || { status: 'Hadir' }),
        keterangan,
        saved: false,
      },
    }));
  };

  const handleSaveStudent = async (st: Siswa) => {
    const row = draftRows[st.id] || { status: 'Hadir', keterangan: '-' };
    const id = `${tanggal}__${selectedKelas}__${st.id}`;
    const record: AbsensiSiswa = {
      id,
      tanggal,
      kelas: selectedKelas,
      siswaId: st.id,
      namaSiswa: st.namaSiswa,
      status: row.status,
      keterangan: row.keterangan || '-',
    };
    const nextAll = absensi.filter((a) => a.id !== id);
    nextAll.push(record);
    await onSaveAbsensi(nextAll);
    setDraftRows((prev) => ({
      ...prev,
      [st.id]: { ...row, saved: true },
    }));
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Menu Absen Siswa (Wali Kelas)</h2>
          <p className="text-xs text-slate-500 mt-1">
            Isi kehadiran harian siswa kelas perwalian Anda ({waliAssignment.kelas}) dan simpan pada tiap baris siswa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">Tanggal</label>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm font-mono-num"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">Kelas</label>
            <input
              type="text"
              value={selectedKelas}
              onChange={(e) => setSelectedKelas(e.target.value)}
              readOnly
              className="px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-indigo-700"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-3 px-4 w-12 text-center">No</th>
              <th className="py-3 px-4">Nama Siswa</th>
              <th className="py-3 px-4">Jenis Kelamin</th>
              <th className="py-3 px-4">Status Kehadiran (Hadir / Sakit / Ijin / Alpha)</th>
              <th className="py-3 px-4">Keterangan</th>
              <th className="py-3 px-4 w-32 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {classStudents.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-400">
                  Belum ada siswa pada kelas {selectedKelas}.
                </td>
              </tr>
            ) : (
              classStudents.map((st, idx) => {
                const row = draftRows[st.id] || {
                  status: 'Hadir' as AbsensiStatus,
                  keterangan: '-',
                  saved: false,
                };
                return (
                  <tr key={st.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-center font-mono-num text-xs text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">{st.namaSiswa}</td>
                    <td className="py-3 px-4 text-slate-600">{st.jenisKelamin}</td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {STATUS_OPTIONS.map((opt) => {
                          const active = row.status === opt;
                          const colorMap: Record<AbsensiStatus, string> = {
                            Hadir: active
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50',
                            Sakit: active
                              ? 'bg-amber-500 text-white border-amber-500'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50',
                            Ijin: active
                              ? 'bg-sky-600 text-white border-sky-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-sky-50',
                            Alpha: active
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-rose-50',
                          };
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleStatusChange(st.id, opt)}
                              className={`px-3 py-1 rounded-md border text-xs font-semibold transition-colors ${colorMap[opt]}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        value={row.keterangan}
                        onChange={(e) => handleKetChange(st.id, e.target.value)}
                        placeholder="Catatan..."
                        className="w-full min-w-[140px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                      />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleSaveStudent(st)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                          row.saved
                            ? 'bg-emerald-600 text-white'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                        }`}
                      >
                        {row.saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                        Simpan
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
