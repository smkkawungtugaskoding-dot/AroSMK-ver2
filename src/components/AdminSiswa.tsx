import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  Edit3,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { Gender, JurusanSMK, NomorKelas, Siswa, TingkatKelas } from '../types';
import { exportRowsToXlsx, parseXlsxFile, sortAlphabetically } from '../utils/helpers';

interface AdminSiswaProps {
  siswa: Siswa[];
  onSaveSiswa: (items: Siswa[]) => Promise<void>;
}

const TINGKAT_OPTIONS: TingkatKelas[] = ['X', 'XI', 'XII'];
const JURUSAN_OPTIONS: JurusanSMK[] = ['AKL', 'MP', 'PPLG'];
const NOMOR_OPTIONS: NomorKelas[] = ['1', '2', '3', '4', '5'];

export const AdminSiswa: React.FC<AdminSiswaProps> = ({ siswa, onSaveSiswa }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [namaSiswa, setNamaSiswa] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<Gender>('Laki-laki');
  const [tingkat, setTingkat] = useState<TingkatKelas>('X');
  const [jurusan, setJurusan] = useState<JurusanSMK>('PPLG');
  const [nomorKelas, setNomorKelas] = useState<NomorKelas>('1');

  const [filterNama, setFilterNama] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sortedAndFiltered = useMemo(() => {
    const sorted = sortAlphabetically(siswa, (s) => s.namaSiswa);
    return sorted.filter((s) => {
      const matchName = s.namaSiswa.toLowerCase().includes(filterNama.toLowerCase().trim());
      const matchClass = filterKelas === '' || s.kelas === filterKelas;
      return matchName && matchClass;
    });
  }, [siswa, filterNama, filterKelas]);

  const uniqueClasses = useMemo(() => {
    return Array.from(new Set(siswa.map((s) => s.kelas))).sort((a, b) =>
      a.localeCompare(b, 'id')
    );
  }, [siswa]);

  const resetForm = () => {
    setEditingId(null);
    setNamaSiswa('');
    setJenisKelamin('Laki-laki');
    setTingkat('X');
    setJurusan('PPLG');
    setNomorKelas('1');
    setShowForm(false);
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setNamaSiswa('');
    setJenisKelamin('Laki-laki');
    setTingkat('X');
    setJurusan('PPLG');
    setNomorKelas('1');
    setShowForm(true);
    setStatusMsg('');
  };

  const handleEdit = (item: Siswa) => {
    setEditingId(item.id);
    setNamaSiswa(item.namaSiswa);
    setJenisKelamin(item.jenisKelamin);
    setTingkat(item.tingkat);
    setJurusan(item.jurusan);
    setNomorKelas(item.nomorKelas);
    setShowForm(true);
    setStatusMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaSiswa.trim()) return;
    const kelasFormatted = `${tingkat} ${jurusan} ${nomorKelas}`;
    let updated: Siswa[];
    if (editingId) {
      updated = siswa.map((s) =>
        s.id === editingId
          ? {
              ...s,
              namaSiswa: namaSiswa.trim(),
              jenisKelamin,
              tingkat,
              jurusan,
              nomorKelas,
              kelas: kelasFormatted,
            }
          : s
      );
      setStatusMsg('Data siswa berhasil diperbarui.');
    } else {
      const newSiswa: Siswa = {
        id: `sis-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        namaSiswa: namaSiswa.trim(),
        jenisKelamin,
        tingkat,
        jurusan,
        nomorKelas,
        kelas: kelasFormatted,
      };
      updated = [...siswa, newSiswa];
      setStatusMsg('Data siswa baru berhasil ditambahkan dan diurutkan sesuai abjad.');
    }
    await onSaveSiswa(sortAlphabetically(updated, (s) => s.namaSiswa));
    resetForm();
  };

  const handleDelete = async (id: string) => {
    const updated = siswa.filter((s) => s.id !== id);
    await onSaveSiswa(updated);
    setStatusMsg('Data siswa telah dihapus.');
  };

  const handleDeleteAll = async () => {
    await onSaveSiswa([]);
    setConfirmClearAll(false);
    setStatusMsg('Seluruh data siswa berhasil dihapus.');
  };

  const handleExportXlsx = () => {
    const rows = sortAlphabetically(siswa, (s) => s.namaSiswa).map((s, idx) => ({
      No: idx + 1,
      'Nama Siswa': s.namaSiswa,
      'Jenis Kelamin': s.jenisKelamin,
      Kelas: s.kelas,
    }));
    exportRowsToXlsx('Data_Siswa_AroSMK.xlsx', 'Siswa', rows);
  };

  const handleImportXlsx = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseXlsxFile(file);
      const imported: Siswa[] = parsed
        .map((row, idx): Siswa | null => {
          const nama = String(
            row['Nama Siswa'] ?? row['namaSiswa'] ?? row['Nama'] ?? row['nama'] ?? ''
          ).trim();
          if (!nama) return null;
          const jkRaw = String(
            row['Jenis Kelamin'] ?? row['jenisKelamin'] ?? row['JK'] ?? 'Laki-laki'
          ).trim();
          const jk: Gender =
            jkRaw.toLowerCase().startsWith('p') ? 'Perempuan' : 'Laki-laki';
          const kelasRaw = String(row['Kelas'] ?? row['kelas'] ?? 'X PPLG 1').trim();
          const parts = kelasRaw.split(/\s+/);
          const t = (['X', 'XI', 'XII'].includes(parts[0]) ? parts[0] : 'X') as TingkatKelas;
          const j = (['AKL', 'MP', 'PPLG'].includes(parts[1]) ? parts[1] : 'PPLG') as JurusanSMK;
          const n = (['1', '2', '3', '4', '5'].includes(parts[2]) ? parts[2] : '1') as NomorKelas;
          return {
            id: `sis-imp-${Date.now()}-${idx}`,
            namaSiswa: nama,
            jenisKelamin: jk,
            tingkat: t,
            jurusan: j,
            nomorKelas: n,
            kelas: `${t} ${j} ${n}`,
          };
        })
        .filter((x): x is Siswa => x !== null);

      const merged = sortAlphabetically([...siswa, ...imported], (s) => s.namaSiswa);
      await onSaveSiswa(merged);
      setStatusMsg(`Berhasil mengimpor ${imported.length} data siswa dari spreadsheet (.xlsx).`);
    } catch {
      setStatusMsg('Gagal membaca file .xlsx. Pastikan format kolom benar (Nama Siswa, Jenis Kelamin, Kelas).');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Data Siswa</h2>
            <p className="text-xs text-slate-500 mt-1">
              Kelola peserta didik kelas X, XI, XII untuk jurusan AKL, MP, dan PPLG (rombel 1–5). Otomatis tersusun sesuai abjad.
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
                disabled={siswa.length === 0}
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

        {/* Add / Edit Student Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mt-6 p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4"
          >
            <h3 className="text-sm font-bold text-slate-900">
              {editingId ? 'Edit Data Siswa' : 'Form Tambah Siswa Baru'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nama Siswa
                </label>
                <input
                  type="text"
                  required
                  value={namaSiswa}
                  onChange={(e) => setNamaSiswa(e.target.value)}
                  placeholder="Masukkan nama lengkap siswa"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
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
                  Kelas &amp; Jurusan
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={tingkat}
                    onChange={(e) => setTingkat(e.target.value as TingkatKelas)}
                    className="px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                  >
                    {TINGKAT_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <select
                    value={jurusan}
                    onChange={(e) => setJurusan(e.target.value as JurusanSMK)}
                    className="px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                  >
                    {JURUSAN_OPTIONS.map((j) => (
                      <option key={j} value={j}>
                        {j}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Jumlah / Nomor Kelas
                </label>
                <select
                  value={nomorKelas}
                  onChange={(e) => setNomorKelas(e.target.value as NomorKelas)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                >
                  {NOMOR_OPTIONS.map((n) => (
                    <option key={n} value={n}>
                      {n} ({tingkat} {jurusan} {n})
                    </option>
                  ))}
                </select>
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
                {editingId ? 'Simpan Perubahan' : 'Simpan Siswa'}
              </button>
            </div>
          </form>
        )}

        {/* Filter Bar */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filterNama}
              onChange={(e) => setFilterNama(e.target.value)}
              placeholder="Filter nama siswa..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
          <select
            value={filterKelas}
            onChange={(e) => setFilterKelas(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm sm:w-52"
          >
            <option value="">Semua Kelas</option>
            {uniqueClasses.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="mt-4 overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 w-14 text-center">No</th>
                <th className="py-3 px-4">Nama Siswa</th>
                <th className="py-3 px-4">Jenis Kelamin</th>
                <th className="py-3 px-4">Kelas</th>
                <th className="py-3 px-4 text-right w-40">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sortedAndFiltered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400 text-sm">
                    Tidak ada data siswa yang ditampilkan.
                  </td>
                </tr>
              ) : (
                sortedAndFiltered.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-center font-mono-num text-xs text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">{item.namaSiswa}</td>
                    <td className="py-3 px-4 text-slate-600">{item.jenisKelamin}</td>
                    <td className="py-3 px-4 font-medium text-indigo-700">{item.kelas}</td>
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
