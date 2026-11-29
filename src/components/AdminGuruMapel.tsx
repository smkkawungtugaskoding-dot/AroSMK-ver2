import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import type { Guru, GuruMapelAssignment, KelasRombel, Mapel, Siswa } from '../types';
import { sortAlphabetically } from '../utils/helpers';

interface AdminGuruMapelProps {
  guru: Guru[];
  siswa: Siswa[];
  mapel: Mapel[];
  kelasRombel: KelasRombel[];
  guruMapel: GuruMapelAssignment[];
  onSaveMapel: (items: Mapel[]) => Promise<void>;
  onSaveKelasRombel: (items: KelasRombel[]) => Promise<void>;
  onSaveGuruMapel: (items: GuruMapelAssignment[]) => Promise<void>;
}

export const AdminGuruMapel: React.FC<AdminGuruMapelProps> = ({
  guru,
  siswa,
  mapel,
  kelasRombel,
  guruMapel,
  onSaveMapel,
  onSaveKelasRombel,
  onSaveGuruMapel,
}) => {
  // 1. Master Mata Pelajaran
  const [kodeMapel, setKodeMapel] = useState('');
  const [pelajaran, setPelajaran] = useState('');

  // 2. Master Kelas dari Siswa
  const studentClasses = useMemo(() => {
    return Array.from(new Set(siswa.map((s) => s.kelas))).sort((a, b) =>
      a.localeCompare(b, 'id')
    );
  }, [siswa]);

  const [selectedKelasSiswa, setSelectedKelasSiswa] = useState('');
  const [rombelInput, setRombelInput] = useState('');

  // 3. Penetapan Guru Mata Pelajaran
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedGuruId, setSelectedGuruId] = useState('');
  const [selectedMapelId, setSelectedMapelId] = useState('');
  const [selectedKelasId, setSelectedKelasId] = useState('');
  const [tugasTambahan, setTugasTambahan] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const sortedGuruMapel = useMemo(
    () => sortAlphabetically(guruMapel, (item) => item.namaGuru),
    [guruMapel]
  );

  const handleAddMapel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kodeMapel.trim() || !pelajaran.trim()) return;
    const newItem: Mapel = {
      id: `mpl-${Date.now()}`,
      kodeMapel: kodeMapel.trim().toUpperCase(),
      pelajaran: pelajaran.trim(),
    };
    await onSaveMapel([...mapel, newItem]);
    setKodeMapel('');
    setPelajaran('');
    setStatusMsg(`Mata pelajaran "${newItem.pelajaran}" berhasil ditambahkan.`);
  };

  const handleDeleteMapel = async (id: string) => {
    await onSaveMapel(mapel.filter((m) => m.id !== id));
  };

  const handleAddKelasRombel = async (e: React.FormEvent) => {
    e.preventDefault();
    const kls = selectedKelasSiswa || studentClasses[0] || '';
    if (!kls || !rombelInput.trim()) return;
    const newItem: KelasRombel = {
      id: `kls-${Date.now()}`,
      kodeKelas: kls.replace(/\s+/g, '-').toUpperCase(),
      kelas: kls,
      rombel: rombelInput.trim(),
    };
    await onSaveKelasRombel([...kelasRombel, newItem]);
    setRombelInput('');
    setStatusMsg(`Kelas "${kls}" (${newItem.rombel}) berhasil ditambahkan.`);
  };

  const handleDeleteKelasRombel = async (id: string) => {
    await onSaveKelasRombel(kelasRombel.filter((k) => k.id !== id));
  };

  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    const g = guru.find((item) => item.id === selectedGuruId);
    const m = mapel.find((item) => item.id === selectedMapelId);
    const k = kelasRombel.find((item) => item.id === selectedKelasId);
    if (!g || !m || !k) return;

    let updated: GuruMapelAssignment[];
    if (editingId) {
      updated = guruMapel.map((item) =>
        item.id === editingId
          ? {
              ...item,
              guruId: g.id,
              namaGuru: g.namaGuru,
              jenisKelamin: g.jenisKelamin,
              guruMataPelajaran: m.pelajaran,
              kodeMapel: m.kodeMapel,
              kelas: k.kelas,
              tugasTambahan: tugasTambahan.trim() || '-',
            }
          : item
      );
      setStatusMsg('Data Guru Mata Pelajaran berhasil diperbarui.');
    } else {
      const newAssign: GuruMapelAssignment = {
        id: `gm-${Date.now()}`,
        guruId: g.id,
        namaGuru: g.namaGuru,
        jenisKelamin: g.jenisKelamin,
        guruMataPelajaran: m.pelajaran,
        kodeMapel: m.kodeMapel,
        kelas: k.kelas,
        tugasTambahan: tugasTambahan.trim() || '-',
      };
      updated = [...guruMapel, newAssign];
      setStatusMsg('Guru Mata Pelajaran berhasil disimpan dan otomatis diurutkan sesuai abjad.');
    }

    await onSaveGuruMapel(sortAlphabetically(updated, (item) => item.namaGuru));
    setEditingId(null);
    setTugasTambahan('');
  };

  const handleEditAssignment = (item: GuruMapelAssignment) => {
    setEditingId(item.id);
    setSelectedGuruId(item.guruId);
    const matchedMapel = mapel.find((m) => m.pelajaran === item.guruMataPelajaran);
    if (matchedMapel) setSelectedMapelId(matchedMapel.id);
    const matchedKelas = kelasRombel.find((k) => k.kelas === item.kelas);
    if (matchedKelas) setSelectedKelasId(matchedKelas.id);
    setTugasTambahan(item.tugasTambahan === '-' ? '' : item.tugasTambahan);
  };

  const handleDeleteAssignment = async (id: string) => {
    await onSaveGuruMapel(guruMapel.filter((item) => item.id !== id));
    setStatusMsg('Penugasan Guru Mata Pelajaran telah dihapus.');
  };

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div className="px-4 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-800">
          {statusMsg}
        </div>
      )}

      {/* Row 1: Data Mata Pelajaran & Data Kelas dari Siswa */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Mata Pelajaran */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">1. Data Mata Pelajaran</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Tambahkan Kode Mapel dan Nama Pelajaran.
            </p>
          </div>
          <form onSubmit={handleAddMapel} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              required
              value={kodeMapel}
              onChange={(e) => setKodeMapel(e.target.value)}
              placeholder="Kode Mapel"
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
            <input
              type="text"
              required
              value={pelajaran}
              onChange={(e) => setPelajaran(e.target.value)}
              placeholder="Nama Pelajaran"
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm sm:col-span-2"
            />
            <button
              type="submit"
              className="sm:col-span-3 py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Mata Pelajaran
            </button>
          </form>

          <div className="border border-slate-200 rounded-xl overflow-hidden max-h-56 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3">Kode Mapel</th>
                  <th className="py-2.5 px-3">Pelajaran</th>
                  <th className="py-2.5 px-3 text-right">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mapel.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-4 text-center text-slate-400">
                      Belum ada mata pelajaran.
                    </td>
                  </tr>
                ) : (
                  mapel.map((m) => (
                    <tr key={m.id}>
                      <td className="py-2 px-3 font-mono-num font-semibold text-indigo-700">
                        {m.kodeMapel}
                      </td>
                      <td className="py-2 px-3 text-slate-800">{m.pelajaran}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteMapel(m.id)}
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

        {/* Input Kelas dari Menu Siswa */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">2. Data Kelas (Dari Menu Siswa)</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Pilih kelas yang sudah tersimpan pada Menu Siswa dan lengkapi Rombel.
            </p>
          </div>
          <form onSubmit={handleAddKelasRombel} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <select
              value={selectedKelasSiswa || studentClasses[0] || ''}
              onChange={(e) => setSelectedKelasSiswa(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
            >
              {studentClasses.length === 0 ? (
                <option value="">Belum ada kelas di Menu Siswa</option>
              ) : (
                studentClasses.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))
              )}
            </select>
            <input
              type="text"
              required
              value={rombelInput}
              onChange={(e) => setRombelInput(e.target.value)}
              placeholder="Rombel (misal: PPLG 1)"
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
            <button
              type="submit"
              disabled={studentClasses.length === 0}
              className="sm:col-span-2 py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Kelas &amp; Rombel
            </button>
          </form>

          <div className="border border-slate-200 rounded-xl overflow-hidden max-h-56 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3">Kelas</th>
                  <th className="py-2.5 px-3">Rombel</th>
                  <th className="py-2.5 px-3 text-right">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {kelasRombel.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-4 text-center text-slate-400">
                      Belum ada data kelas rombel.
                    </td>
                  </tr>
                ) : (
                  kelasRombel.map((k) => (
                    <tr key={k.id}>
                      <td className="py-2 px-3 font-medium text-slate-900">{k.kelas}</td>
                      <td className="py-2 px-3 text-slate-600">{k.rombel}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteKelasRombel(k.id)}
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

      {/* Section 3: Penetapan & Daftar Guru Mata Pelajaran */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            3. Penetapan Guru Mata Pelajaran
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Hubungkan Guru dengan Mata Pelajaran dan Kelas yang diampu. Data tersimpan otomatis dan terhubung ke menu Penilaian Guru.
          </p>
        </div>

        <form
          onSubmit={handleSaveAssignment}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200"
        >
          <select
            required
            value={selectedGuruId}
            onChange={(e) => setSelectedGuruId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          >
            <option value="">-- Pilih Guru --</option>
            {sortAlphabetically(guru, (g) => g.namaGuru).map((g) => (
              <option key={g.id} value={g.id}>
                {g.namaGuru}
              </option>
            ))}
          </select>

          <select
            required
            value={selectedMapelId}
            onChange={(e) => setSelectedMapelId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          >
            <option value="">-- Pilih Mata Pelajaran --</option>
            {mapel.map((m) => (
              <option key={m.id} value={m.id}>
                {m.kodeMapel} - {m.pelajaran}
              </option>
            ))}
          </select>

          <select
            required
            value={selectedKelasId}
            onChange={(e) => setSelectedKelasId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          >
            <option value="">-- Pilih Kelas --</option>
            {kelasRombel.map((k) => (
              <option key={k.id} value={k.id}>
                {k.kelas} ({k.rombel})
              </option>
            ))}
          </select>

          <input
            type="text"
            value={tugasTambahan}
            onChange={(e) => setTugasTambahan(e.target.value)}
            placeholder="Tugas Tambahan (opsional)"
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          />

          <button
            type="submit"
            className="py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
          >
            {editingId ? 'Simpan Perubahan' : 'Simpan Penugasan'}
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
                <th className="py-3 px-4">Kelas</th>
                <th className="py-3 px-4">Tugas Tambahan</th>
                <th className="py-3 px-4 text-right w-40">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sortedGuruMapel.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Belum ada data guru mata pelajaran.
                  </td>
                </tr>
              ) : (
                sortedGuruMapel.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-center font-mono-num text-xs text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">{item.namaGuru}</td>
                    <td className="py-3 px-4 text-slate-600">{item.jenisKelamin}</td>
                    <td className="py-3 px-4 text-slate-800">
                      {item.guruMataPelajaran}{' '}
                      <span className="text-xs font-mono-num text-slate-400">({item.kodeMapel})</span>
                    </td>
                    <td className="py-3 px-4 font-medium text-indigo-700">{item.kelas}</td>
                    <td className="py-3 px-4 text-slate-600">{item.tugasTambahan}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditAssignment(item)}
                          className="px-2.5 py-1.5 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-medium inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAssignment(item.id)}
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
