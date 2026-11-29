import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import type { Gender, Guru, KelasRombel, WaliKelasAssignment } from '../types';
import { sortAlphabetically } from '../utils/helpers';

interface AdminWaliKelasProps {
  guru: Guru[];
  kelasRombel: KelasRombel[];
  waliKelas: WaliKelasAssignment[];
  onSaveGuru: (items: Guru[]) => Promise<void>;
  onSaveKelasRombel: (items: KelasRombel[]) => Promise<void>;
  onSaveWaliKelas: (items: WaliKelasAssignment[]) => Promise<void>;
}

export const AdminWaliKelas: React.FC<AdminWaliKelasProps> = ({
  guru,
  kelasRombel,
  waliKelas,
  onSaveGuru,
  onSaveKelasRombel,
  onSaveWaliKelas,
}) => {
  // 1. Input Kelas & Rombel
  const [kodeKelas, setKodeKelas] = useState('');
  const [rombel, setRombel] = useState('');

  // 2. Input Nama Guru (tambahan cepat ke daftar Guru)
  const [namaGuruBaru, setNamaGuruBaru] = useState('');
  const [jkGuruBaru, setJkGuruBaru] = useState<Gender>('Laki-laki');
  const [mapelGuruBaru, setMapelGuruBaru] = useState('');

  // 3. Penetapan Wali Kelas
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedKelasId, setSelectedKelasId] = useState('');
  const [selectedGuruId, setSelectedGuruId] = useState('');
  const [tugasTambahan, setTugasTambahan] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const sortedWaliKelas = useMemo(
    () => sortAlphabetically(waliKelas, (w) => w.namaGuru),
    [waliKelas]
  );

  const handleAddKelas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kodeKelas.trim() || !rombel.trim()) return;
    const kelasReadable = kodeKelas.trim().replace(/-/g, ' ');
    const newKelas: KelasRombel = {
      id: `kls-${Date.now()}`,
      kodeKelas: kodeKelas.trim().toUpperCase(),
      kelas: kelasReadable,
      rombel: rombel.trim(),
    };
    await onSaveKelasRombel([...kelasRombel, newKelas]);
    setKodeKelas('');
    setRombel('');
    setStatusMsg(`Kelas "${newKelas.kodeKelas}" (${newKelas.rombel}) berhasil ditambahkan.`);
  };

  const handleDeleteKelas = async (id: string) => {
    await onSaveKelasRombel(kelasRombel.filter((k) => k.id !== id));
  };

  const handleAddGuru = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaGuruBaru.trim()) return;
    const newGuru: Guru = {
      id: `gur-${Date.now()}`,
      namaGuru: namaGuruBaru.trim(),
      jenisKelamin: jkGuruBaru,
      guruMataPelajaran: mapelGuruBaru.trim() || 'Guru Produktif SMK',
    };
    const updated = sortAlphabetically([...guru, newGuru], (g) => g.namaGuru);
    await onSaveGuru(updated);
    setNamaGuruBaru('');
    setMapelGuruBaru('');
    setStatusMsg(`Nama guru "${newGuru.namaGuru}" berhasil ditambahkan.`);
  };

  const handleDeleteGuru = async (id: string) => {
    await onSaveGuru(guru.filter((g) => g.id !== id));
  };

  const handleSaveWali = async (e: React.FormEvent) => {
    e.preventDefault();
    const k = kelasRombel.find((item) => item.id === selectedKelasId);
    const g = guru.find((item) => item.id === selectedGuruId);
    if (!k || !g) return;

    const tugas = tugasTambahan.trim() || `Wali Kelas ${k.kelas}`;
    let updated: WaliKelasAssignment[];

    if (editingId) {
      updated = waliKelas.map((w) =>
        w.id === editingId
          ? {
              ...w,
              guruId: g.id,
              namaGuru: g.namaGuru,
              jenisKelamin: g.jenisKelamin,
              guruMataPelajaran: g.guruMataPelajaran,
              kodeKelas: k.kodeKelas,
              rombel: k.rombel,
              kelas: k.kelas,
              tugasTambahan: tugas,
            }
          : w
      );
      setStatusMsg('Data Wali Kelas berhasil diperbarui.');
    } else {
      const newWali: WaliKelasAssignment = {
        id: `wk-${Date.now()}`,
        guruId: g.id,
        namaGuru: g.namaGuru,
        jenisKelamin: g.jenisKelamin,
        guruMataPelajaran: g.guruMataPelajaran,
        kodeKelas: k.kodeKelas,
        rombel: k.rombel,
        kelas: k.kelas,
        tugasTambahan: tugas,
      };
      updated = [...waliKelas, newWali];
      setStatusMsg('Wali Kelas berhasil disimpan dan muncul otomatis secara berurutan sesuai abjad.');
    }

    await onSaveWaliKelas(sortAlphabetically(updated, (w) => w.namaGuru));
    setEditingId(null);
    setTugasTambahan('');
  };

  const handleEditWali = (item: WaliKelasAssignment) => {
    setEditingId(item.id);
    const matchedKelas = kelasRombel.find((k) => k.kelas === item.kelas || k.kodeKelas === item.kodeKelas);
    if (matchedKelas) setSelectedKelasId(matchedKelas.id);
    setSelectedGuruId(item.guruId);
    setTugasTambahan(item.tugasTambahan);
  };

  const handleDeleteWali = async (id: string) => {
    await onSaveWaliKelas(waliKelas.filter((w) => w.id !== id));
    setStatusMsg('Data Wali Kelas berhasil dihapus.');
  };

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div className="px-4 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-800">
          {statusMsg}
        </div>
      )}

      {/* Row 1: Data Kelas/Rombel & Data Nama Guru */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Data Kelas & Rombel */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">1. Data Kelas dan Rombel</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Tambahkan Kode Kelas dan Rombel untuk penugasan Wali Kelas.
            </p>
          </div>
          <form onSubmit={handleAddKelas} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              value={kodeKelas}
              onChange={(e) => setKodeKelas(e.target.value)}
              placeholder="Kode Kelas (misal: X-PPLG-1)"
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
            <input
              type="text"
              required
              value={rombel}
              onChange={(e) => setRombel(e.target.value)}
              placeholder="Rombel (misal: PPLG 1)"
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
            <button
              type="submit"
              className="sm:col-span-2 py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Kelas &amp; Rombel
            </button>
          </form>

          <div className="border border-slate-200 rounded-xl overflow-hidden max-h-56 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3">Kode Kelas</th>
                  <th className="py-2.5 px-3">Rombel</th>
                  <th className="py-2.5 px-3 text-right">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {kelasRombel.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-4 text-center text-slate-400">
                      Belum ada data kelas.
                    </td>
                  </tr>
                ) : (
                  kelasRombel.map((k) => (
                    <tr key={k.id}>
                      <td className="py-2 px-3 font-mono-num font-semibold text-indigo-700">
                        {k.kodeKelas}
                      </td>
                      <td className="py-2 px-3 text-slate-800">{k.rombel}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteKelas(k.id)}
                          className="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Data Nama Guru */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">2. Data Nama Guru</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Tambahkan atau hapus daftar Nama Guru yang tersedia untuk Wali Kelas.
            </p>
          </div>
          <form onSubmit={handleAddGuru} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              required
              value={namaGuruBaru}
              onChange={(e) => setNamaGuruBaru(e.target.value)}
              placeholder="Nama Guru"
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
            <select
              value={jkGuruBaru}
              onChange={(e) => setJkGuruBaru(e.target.value as Gender)}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
            >
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
            <input
              type="text"
              value={mapelGuruBaru}
              onChange={(e) => setMapelGuruBaru(e.target.value)}
              placeholder="Mapel"
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
            <button
              type="submit"
              className="sm:col-span-3 py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Nama Guru
            </button>
          </form>

          <div className="border border-slate-200 rounded-xl overflow-hidden max-h-56 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3">Nama Guru</th>
                  <th className="py-2.5 px-3">Mapel</th>
                  <th className="py-2.5 px-3 text-right">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {guru.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-4 text-center text-slate-400">
                      Belum ada data guru.
                    </td>
                  </tr>
                ) : (
                  sortAlphabetically(guru, (g) => g.namaGuru).map((g) => (
                    <tr key={g.id}>
                      <td className="py-2 px-3 font-medium text-slate-900">{g.namaGuru}</td>
                      <td className="py-2 px-3 text-slate-600">{g.guruMataPelajaran}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteGuru(g.id)}
                          className="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Section 3: Penetapan & Tabel Wali Kelas */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div>
          <h3 className="text-lg font-bold text-slate-900">3. Daftar Wali Kelas</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Guru yang ditetapkan sebagai Wali Kelas akan otomatis memperoleh menu Absensi, Cetak Absen Siswa, dan Cetak Rapor saat login sebagai Guru.
          </p>
        </div>

        <form
          onSubmit={handleSaveWali}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200"
        >
          <select
            required
            value={selectedKelasId}
            onChange={(e) => setSelectedKelasId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          >
            <option value="">-- Pilih Kelas &amp; Rombel --</option>
            {kelasRombel.map((k) => (
              <option key={k.id} value={k.id}>
                {k.kelas} ({k.rombel})
              </option>
            ))}
          </select>

          <select
            required
            value={selectedGuruId}
            onChange={(e) => setSelectedGuruId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          >
            <option value="">-- Pilih Nama Guru --</option>
            {sortAlphabetically(guru, (g) => g.namaGuru).map((g) => (
              <option key={g.id} value={g.id}>
                {g.namaGuru}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={tugasTambahan}
            onChange={(e) => setTugasTambahan(e.target.value)}
            placeholder="Tugas Tambahan (default: Wali Kelas)"
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          />

          <button
            type="submit"
            className="py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
          >
            {editingId ? 'Simpan Perubahan' : 'Tetapkan Wali Kelas'}
          </button>
        </form>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 w-12 text-center">No</th>
                <th className="py-3 px-4">Nama Guru</th>
                <th className="py-3 px-4">Jenis Kelamin</th>
                <th className="py-3 px-4">Guru Mata Pelajaran</th>
                <th className="py-3 px-4">Tugas Tambahan</th>
                <th className="py-3 px-4">Kelas</th>
                <th className="py-3 px-4 text-right w-40">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sortedWaliKelas.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Belum ada Wali Kelas yang ditetapkan.
                  </td>
                </tr>
              ) : (
                sortedWaliKelas.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-center font-mono-num text-xs text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">{item.namaGuru}</td>
                    <td className="py-3 px-4 text-slate-600">{item.jenisKelamin}</td>
                    <td className="py-3 px-4 text-slate-700">{item.guruMataPelajaran}</td>
                    <td className="py-3 px-4 text-slate-700">{item.tugasTambahan}</td>
                    <td className="py-3 px-4 font-medium text-indigo-700">{item.kelas}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditWali(item)}
                          className="px-2.5 py-1.5 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-medium inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteWali(item.id)}
                          className="px-2.5 py-1.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-medium inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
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
