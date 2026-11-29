import React, { useMemo, useRef, useState } from 'react';
import { Download, Edit3, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import type { Gender, Guru } from '../types';
import { exportRowsToXlsx, parseXlsxFile, sortAlphabetically } from '../utils/helpers';

interface AdminGuruProps {
  guru: Guru[];
  onSaveGuru: (items: Guru[]) => Promise<void>;
}

export const AdminGuru: React.FC<AdminGuruProps> = ({ guru, onSaveGuru }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [namaGuru, setNamaGuru] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<Gender>('Laki-laki');
  const [guruMataPelajaran, setGuruMataPelajaran] = useState('');

  const [filterNama, setFilterNama] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sortedAndFiltered = useMemo(() => {
    const sorted = sortAlphabetically(guru, (g) => g.namaGuru);
    return sorted.filter((g) =>
      g.namaGuru.toLowerCase().includes(filterNama.toLowerCase().trim())
    );
  }, [guru, filterNama]);

  const resetForm = () => {
    setEditingId(null);
    setNamaGuru('');
    setJenisKelamin('Laki-laki');
    setGuruMataPelajaran('');
    setShowForm(false);
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setNamaGuru('');
    setJenisKelamin('Laki-laki');
    setGuruMataPelajaran('');
    setShowForm(true);
    setStatusMsg('');
  };

  const handleEdit = (item: Guru) => {
    setEditingId(item.id);
    setNamaGuru(item.namaGuru);
    setJenisKelamin(item.jenisKelamin);
    setGuruMataPelajaran(item.guruMataPelajaran);
    setShowForm(true);
    setStatusMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaGuru.trim() || !guruMataPelajaran.trim()) return;
    let updated: Guru[];
    if (editingId) {
      updated = guru.map((g) =>
        g.id === editingId
          ? {
              ...g,
              namaGuru: namaGuru.trim(),
              jenisKelamin,
              guruMataPelajaran: guruMataPelajaran.trim(),
            }
          : g
      );
      setStatusMsg('Data guru berhasil diperbarui.');
    } else {
      const newGuru: Guru = {
        id: `gur-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        namaGuru: namaGuru.trim(),
        jenisKelamin,
        guruMataPelajaran: guruMataPelajaran.trim(),
      };
      updated = [...guru, newGuru];
      setStatusMsg('Data guru berhasil ditambahkan dan diurutkan sesuai abjad.');
    }
    await onSaveGuru(sortAlphabetically(updated, (g) => g.namaGuru));
    resetForm();
  };

  const handleDelete = async (id: string) => {
    await onSaveGuru(guru.filter((g) => g.id !== id));
    setStatusMsg('Data guru berhasil dihapus.');
  };

  const handleDeleteAll = async () => {
    await onSaveGuru([]);
    setConfirmClearAll(false);
    setStatusMsg('Seluruh data guru berhasil dihapus.');
  };

  const handleExportXlsx = () => {
    const rows = sortAlphabetically(guru, (g) => g.namaGuru).map((g, idx) => ({
      No: idx + 1,
      'Nama Guru': g.namaGuru,
      'Jenis Kelamin': g.jenisKelamin,
      'Guru Mata Pelajaran': g.guruMataPelajaran,
    }));
    exportRowsToXlsx('Data_Guru_AroSMK.xlsx', 'Guru', rows);
  };

  const handleImportXlsx = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseXlsxFile(file);
      const imported: Guru[] = parsed
        .map((row, idx): Guru | null => {
          const nama = String(
            row['Nama Guru'] ?? row['namaGuru'] ?? row['Nama'] ?? ''
          ).trim();
          if (!nama) return null;
          const jkRaw = String(
            row['Jenis Kelamin'] ?? row['jenisKelamin'] ?? 'Laki-laki'
          ).trim();
          const jk: Gender =
            jkRaw.toLowerCase().startsWith('p') ? 'Perempuan' : 'Laki-laki';
          const mapel = String(
            row['Guru Mata Pelajaran'] ?? row['Mata Pelajaran'] ?? row['guruMataPelajaran'] ?? '-'
          ).trim();
          return {
            id: `gur-imp-${Date.now()}-${idx}`,
            namaGuru: nama,
            jenisKelamin: jk,
            guruMataPelajaran: mapel,
          };
        })
        .filter((x): x is Guru => x !== null);
      const merged = sortAlphabetically([...guru, ...imported], (g) => g.namaGuru);
      await onSaveGuru(merged);
      setStatusMsg(`Berhasil mengimpor ${imported.length} data guru dari file .xlsx.`);
    } catch {
      setStatusMsg('Gagal membaca file .xlsx. Pastikan kolom sesuai (Nama Guru, Jenis Kelamin, Guru Mata Pelajaran).');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Data Guru</h2>
            <p className="text-xs text-slate-500 mt-1">
              Kelola daftar pendidik dan mata pelajaran yang diampu secara berurutan sesuai abjad.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleOpenAdd}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Tambah
            </button>

            {showForm && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
            )}

            <button
              type="button"
              onClick={handleExportXlsx}
              className="px-4 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Export (.xlsx)
            </button>

            <label className="px-4 py-2 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
              <Upload className="w-4 h-4" />
              Import (.xlsx)
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleImportXlsx}
                className="hidden"
              />
            </label>

            {!confirmClearAll ? (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                disabled={guru.length === 0}
                className="px-4 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 disabled:opacity-40 text-rose-700 border border-rose-200 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4" />
                Hapus Semua Data
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg">
                <span className="text-xs text-rose-800 font-medium">Yakin hapus semua?</span>
                <button
                  type="button"
                  onClick={handleDeleteAll}
                  className="px-2.5 py-1 rounded bg-rose-600 text-white text-xs font-semibold"
                >
                  Ya, Hapus
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="px-2.5 py-1 rounded bg-white text-slate-600 border border-slate-200 text-xs"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </div>

        {statusMsg && (
          <div className="mt-4 px-3.5 py-2.5 rounded-lg bg-indigo-50 border border-indigo-200 text-xs text-indigo-800 flex items-center justify-between">
            <span>{statusMsg}</span>
            <button onClick={() => setStatusMsg('')} className="text-indigo-500 hover:text-indigo-700">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mt-6 p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4"
          >
            <h3 className="text-sm font-bold text-slate-900">
              {editingId ? 'Edit Data Guru' : 'Form Tambah Guru Baru'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nama Guru
                </label>
                <input
                  type="text"
                  required
                  value={namaGuru}
                  onChange={(e) => setNamaGuru(e.target.value)}
                  placeholder="Contoh: Budi Santoso, S.Kom."
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Jenis Kelamin
                </label>
                <select
                  value={jenisKelamin}
                  onChange={(e) => setJenisKelamin(e.target.value as Gender)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                >
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Guru Mata Pelajaran
                </label>
                <input
                  type="text"
                  required
                  value={guruMataPelajaran}
                  onChange={(e) => setGuruMataPelajaran(e.target.value)}
                  placeholder="Contoh: Bahasa Indonesia"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
              >
                {editingId ? 'Simpan Perubahan' : 'Simpan Guru'}
              </button>
            </div>
          </form>
        )}

        {/* Search Filter */}
        <div className="mt-6 relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterNama}
            onChange={(e) => setFilterNama(e.target.value)}
            placeholder="Filter nama guru..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        {/* Table */}
        <div className="mt-4 overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 w-14 text-center">No</th>
                <th className="py-3 px-4">Nama Guru</th>
                <th className="py-3 px-4">Jenis Kelamin</th>
                <th className="py-3 px-4">Guru Mata Pelajaran</th>
                <th className="py-3 px-4 text-right w-40">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sortedAndFiltered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400 text-sm">
                    Tidak ada data guru yang ditemukan.
                  </td>
                </tr>
              ) : (
                sortedAndFiltered.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-center font-mono-num text-xs text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">{item.namaGuru}</td>
                    <td className="py-3 px-4 text-slate-600">{item.jenisKelamin}</td>
                    <td className="py-3 px-4 text-slate-700">{item.guruMataPelajaran}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="px-2.5 py-1.5 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-medium inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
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
