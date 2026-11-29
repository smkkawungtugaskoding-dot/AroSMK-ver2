import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import type { GuruMapelAssignment, JurnalPembelajaran, Siswa } from '../types';

interface GuruJurnalProps {
  guruName: string;
  guruId: string;
  jurnal: JurnalPembelajaran[];
  siswa: Siswa[];
  guruMapel: GuruMapelAssignment[];
  onSaveJurnal: (items: JurnalPembelajaran[]) => Promise<void>;
}

export const GuruJurnal: React.FC<GuruJurnalProps> = ({
  guruName,
  guruId,
  jurnal,
  siswa,
  guruMapel,
  onSaveJurnal,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const availableClasses = useMemo(() => {
    const fromSiswa = siswa.map((s) => s.kelas);
    const fromGm = guruMapel.map((gm) => gm.kelas);
    return Array.from(new Set([...fromSiswa, ...fromGm])).sort((a, b) =>
      a.localeCompare(b, 'id')
    );
  }, [siswa, guruMapel]);

  const [hariTanggal, setHariTanggal] = useState(() => {
    const now = new Date();
    const dayName = new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(now);
    const isoDate = now.toISOString().slice(0, 10);
    return `${dayName}, ${isoDate}`;
  });
  const [kelas, setKelas] = useState(availableClasses[0] || 'X PPLG 1');
  const [mataPelajaran, setMataPelajaran] = useState('');
  const [jamKe, setJamKe] = useState('1 - 2');
  const [capaianPembelajaran, setCapaianPembelajaran] = useState('');
  const [tujuanPembelajaran, setTujuanPembelajaran] = useState('');
  const [kbm, setKbm] = useState('');
  const [refleksiAsesmen, setRefleksiAsesmen] = useState('');
  const [siswaTidakHadir, setSiswaTidakHadir] = useState('-');

  const filteredJurnal = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return jurnal.filter((j) => {
      if (!q) return true;
      return (
        j.namaGuru.toLowerCase().includes(q) ||
        j.kelas.toLowerCase().includes(q) ||
        j.mataPelajaran.toLowerCase().includes(q) ||
        j.hariTanggal.toLowerCase().includes(q)
      );
    });
  }, [jurnal, searchTerm]);

  const resetForm = () => {
    setEditingId(null);
    setMataPelajaran('');
    setJamKe('1 - 2');
    setCapaianPembelajaran('');
    setTujuanPembelajaran('');
    setKbm('');
    setRefleksiAsesmen('');
    setSiswaTidakHadir('-');
    setShowForm(false);
  };

  const handleEdit = (item: JurnalPembelajaran) => {
    setEditingId(item.id);
    setHariTanggal(item.hariTanggal);
    setKelas(item.kelas);
    setMataPelajaran(item.mataPelajaran);
    setJamKe(item.jamKe);
    setCapaianPembelajaran(item.capaianPembelajaran);
    setTujuanPembelajaran(item.tujuanPembelajaran);
    setKbm(item.kbm);
    setRefleksiAsesmen(item.refleksiAsesmen);
    setSiswaTidakHadir(item.siswaTidakHadir);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hariTanggal.trim() || !kelas.trim() || !capaianPembelajaran.trim()) return;

    let updated: JurnalPembelajaran[];
    if (editingId) {
      updated = jurnal.map((j) =>
        j.id === editingId
          ? {
              ...j,
              hariTanggal,
              kelas,
              mataPelajaran: mataPelajaran || 'Mata Pelajaran',
              jamKe,
              capaianPembelajaran,
              tujuanPembelajaran,
              kbm,
              refleksiAsesmen,
              siswaTidakHadir: siswaTidakHadir || '-',
            }
          : j
      );
    } else {
      const newEntry: JurnalPembelajaran = {
        id: `jrn-${Date.now()}`,
        guruId,
        namaGuru: guruName,
        hariTanggal,
        kelas,
        mataPelajaran: mataPelajaran || 'Mata Pelajaran',
        jamKe,
        capaianPembelajaran,
        tujuanPembelajaran,
        kbm,
        refleksiAsesmen,
        siswaTidakHadir: siswaTidakHadir || '-',
      };
      updated = [newEntry, ...jurnal];
    }

    await onSaveJurnal(updated);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    await onSaveJurnal(jurnal.filter((j) => j.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Jurnal Pembelajaran &amp; Jadwal Mengajar</h2>
            <p className="text-xs text-slate-500 mt-1">
              Catat jadwal pelajaran dan jurnal kegiatan belajar mengajar harian untuk seluruh guru mata pelajaran.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {showForm ? 'Tutup Form' : 'Tambah Jurnal / Jadwal'}
            </button>
          </div>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mt-6 p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4"
          >
            <h3 className="text-sm font-bold text-slate-900">
              {editingId ? 'Edit Jurnal Pembelajaran' : 'Isi Jurnal Mengajar Harian'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Hari / Tanggal
                </label>
                <input
                  type="text"
                  required
                  value={hariTanggal}
                  onChange={(e) => setHariTanggal(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Kelas</label>
                <select
                  value={kelas}
                  onChange={(e) => setKelas(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                >
                  {availableClasses.length === 0 ? (
                    <option value="X PPLG 1">X PPLG 1</option>
                  ) : (
                    availableClasses.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Mata Pelajaran
                </label>
                <input
                  type="text"
                  required
                  value={mataPelajaran}
                  onChange={(e) => setMataPelajaran(e.target.value)}
                  placeholder="Nama Mata Pelajaran"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Jam Ke-</label>
                <input
                  type="text"
                  required
                  value={jamKe}
                  onChange={(e) => setJamKe(e.target.value)}
                  placeholder="Contoh: 1 - 4"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-mono-num"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Capaian Pembelajaran
                </label>
                <textarea
                  rows={2}
                  required
                  value={capaianPembelajaran}
                  onChange={(e) => setCapaianPembelajaran(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tujuan Pembelajaran
                </label>
                <textarea
                  rows={2}
                  required
                  value={tujuanPembelajaran}
                  onChange={(e) => setTujuanPembelajaran(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  KBM (Kegiatan Belajar Mengajar)
                </label>
                <textarea
                  rows={2}
                  required
                  value={kbm}
                  onChange={(e) => setKbm(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Refleksi Guru dan Asesmen Pembelajaran
                </label>
                <textarea
                  rows={2}
                  required
                  value={refleksiAsesmen}
                  onChange={(e) => setRefleksiAsesmen(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Siswa Tidak Hadir
              </label>
              <input
                type="text"
                value={siswaTidakHadir}
                onChange={(e) => setSiswaTidakHadir(e.target.value)}
                placeholder="Nama siswa yang tidak hadir (atau '-' jika nihil)"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
              >
                {editingId ? 'Simpan Perubahan' : 'Simpan Jurnal'}
              </button>
            </div>
          </form>
        )}

        <div className="mt-5 relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari guru, kelas, mapel, atau tanggal..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          />
        </div>

        <div className="mt-4 overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-3 text-center">No</th>
                <th className="py-3 px-3">Hari/Tanggal</th>
                <th className="py-3 px-3">Kelas</th>
                <th className="py-3 px-3">Jam Ke-</th>
                <th className="py-3 px-3">Capaian Pembelajaran</th>
                <th className="py-3 px-3">Tujuan Pembelajaran</th>
                <th className="py-3 px-3">KBM</th>
                <th className="py-3 px-3">Refleksi Guru &amp; Asesmen Pembelajaran</th>
                <th className="py-3 px-3">Siswa Tidak Hadir</th>
                <th className="py-3 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredJurnal.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-slate-400">
                    Belum ada catatan jurnal pembelajaran.
                  </td>
                </tr>
              ) : (
                filteredJurnal.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3 px-3 text-center font-mono-num text-xs text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-medium text-slate-900">{item.hariTanggal}</div>
                      <div className="text-xs text-slate-500">{item.namaGuru}</div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-semibold text-indigo-700">{item.kelas}</div>
                      <div className="text-xs text-slate-500">{item.mataPelajaran}</div>
                    </td>
                    <td className="py-3 px-3 font-mono-num whitespace-nowrap">{item.jamKe}</td>
                    <td className="py-3 px-3 min-w-[180px] text-slate-700">
                      {item.capaianPembelajaran}
                    </td>
                    <td className="py-3 px-3 min-w-[180px] text-slate-700">
                      {item.tujuanPembelajaran}
                    </td>
                    <td className="py-3 px-3 min-w-[180px] text-slate-700">{item.kbm}</td>
                    <td className="py-3 px-3 min-w-[180px] text-slate-700">
                      {item.refleksiAsesmen}
                    </td>
                    <td className="py-3 px-3 min-w-[120px] text-slate-700">
                      {item.siswaTidakHadir}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="p-1.5 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
