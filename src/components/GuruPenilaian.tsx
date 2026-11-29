import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, Check, Save } from 'lucide-react';
import type {
  GuruMapelAssignment,
  KKTPConfig,
  NilaiSiswa,
  ProfilSekolah,
  Siswa,
  WaliKelasAssignment,
} from '../types';
import {
  calculateNilaiAkhir,
  calculateNilaiSisipan,
  computeCapaianKompetensi,
  getScoreColorClasses,
  sortAlphabetically,
} from '../utils/helpers';

interface GuruPenilaianProps {
  guruName: string;
  profil: ProfilSekolah;
  siswa: Siswa[];
  guruMapel: GuruMapelAssignment[];
  waliKelas: WaliKelasAssignment[];
  kktpList: KKTPConfig[];
  nilaiList: NilaiSiswa[];
  onSaveKktp: (items: KKTPConfig[]) => Promise<void>;
  onSaveNilai: (items: NilaiSiswa[]) => Promise<void>;
}

type PenilaianTab = 'ruang_lingkup' | 'akhir_semester' | 'hasil_sisipan' | 'hasil_akhir';

export const GuruPenilaian: React.FC<GuruPenilaianProps> = ({
  guruName,
  profil,
  siswa,
  guruMapel,
  waliKelas,
  kktpList,
  nilaiList,
  onSaveKktp,
  onSaveNilai,
}) => {
  const [tahunPelajaran, setTahunPelajaran] = useState('2026/2027');
  const [semester, setSemester] = useState('Ganjil');
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<PenilaianTab>('ruang_lingkup');
  const [kktpSavedNotice, setKktpSavedNotice] = useState('');

  // Match teacher's Wali Kelas assignment from Admin
  const myWaliAssignment = useMemo(() => {
    return waliKelas.find(
      (w) => w.namaGuru.trim().toLowerCase() === guruName.trim().toLowerCase()
    );
  }, [waliKelas, guruName]);

  // Match teacher's teaching assignments from Admin -> Guru Mata Pelajaran
  const myTeachingAssignments = useMemo(() => {
    const matched = guruMapel.filter(
      (gm) => gm.namaGuru.trim().toLowerCase() === guruName.trim().toLowerCase()
    );
    return matched;
  }, [guruMapel, guruName]);

  const activeAssignment = useMemo(() => {
    return myTeachingAssignments.find((a) => a.id === selectedAssignmentId) || null;
  }, [myTeachingAssignments, selectedAssignmentId]);

  const classStudents = useMemo(() => {
    if (!activeAssignment) return [];
    return sortAlphabetically(
      siswa.filter((s) => s.kelas === activeAssignment.kelas),
      (s) => s.namaSiswa
    );
  }, [siswa, activeAssignment]);

  const kktpKey = activeAssignment
    ? `${tahunPelajaran}__${semester}__${activeAssignment.kelas}__${activeAssignment.guruMataPelajaran}`
    : '';

  const currentKktp = useMemo(() => {
    return kktpList.find((k) => k.id === kktpKey);
  }, [kktpList, kktpKey]);

  const [kktpForm, setKktpForm] = useState({
    kktpMin: 75,
    intervalPerluBimbingan: '0 - 60',
    intervalCukup: '61 - 74',
    intervalBaik: '75 - 88',
    intervalSangatBaik: '89 - 100',
    deskripsiCapaian: '',
  });

  useEffect(() => {
    if (currentKktp) {
      setKktpForm({
        kktpMin: currentKktp.kktpMin,
        intervalPerluBimbingan: currentKktp.intervalPerluBimbingan,
        intervalCukup: currentKktp.intervalCukup,
        intervalBaik: currentKktp.intervalBaik,
        intervalSangatBaik: currentKktp.intervalSangatBaik,
        deskripsiCapaian: currentKktp.deskripsiCapaian,
      });
    } else if (activeAssignment) {
      setKktpForm({
        kktpMin: 75,
        intervalPerluBimbingan: '0 - 60',
        intervalCukup: '61 - 74',
        intervalBaik: '75 - 88',
        intervalSangatBaik: '89 - 100',
        deskripsiCapaian: `kompetensi ${activeAssignment.guruMataPelajaran}`,
      });
    }
  }, [currentKktp, activeAssignment]);

  // Local draft scores state for editing before saving individual student rows
  const [draftScores, setDraftScores] = useState<Record<string, NilaiSiswa>>({});

  useEffect(() => {
    if (!activeAssignment) return;
    const nextDraft: Record<string, NilaiSiswa> = {};
    classStudents.forEach((st) => {
      const id = `${tahunPelajaran}__${semester}__${activeAssignment.kelas}__${activeAssignment.guruMataPelajaran}__${st.id}`;
      const existing = nilaiList.find((n) => n.id === id);
      nextDraft[st.id] = existing
        ? { ...existing }
        : {
            id,
            tahunPelajaran,
            semester,
            kelas: activeAssignment.kelas,
            mapel: activeAssignment.guruMataPelajaran,
            guruNama: activeAssignment.namaGuru,
            siswaId: st.id,
            namaSiswa: st.namaSiswa,
            sumatif1: null,
            sumatif1Saved: false,
            sumatif2: null,
            sumatif2Saved: false,
            sumatif3: null,
            sumatif3Saved: false,
            sts: null,
            stsSaved: false,
            sas: null,
            sasSaved: false,
            nilaiSisipan: null,
            capaianSisipan: '-',
            nilaiAkhir: null,
            capaianAkhir: '-',
          };
    });
    setDraftScores(nextDraft);
  }, [activeAssignment, classStudents, nilaiList, tahunPelajaran, semester]);

  const handleSaveKktp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAssignment) return;
    const nextObj: KKTPConfig = {
      id: kktpKey,
      tahunPelajaran,
      semester,
      kelas: activeAssignment.kelas,
      mapel: activeAssignment.guruMataPelajaran,
      ...kktpForm,
    };
    const filtered = kktpList.filter((k) => k.id !== kktpKey);
    await onSaveKktp([...filtered, nextObj]);
    setKktpSavedNotice('Interval KKTP berhasil disimpan.');
    setTimeout(() => setKktpSavedNotice(''), 2500);
  };

  const updateDraftField = (
    siswaId: string,
    field: 'sumatif1' | 'sumatif2' | 'sumatif3' | 'sts' | 'sas',
    rawValue: string
  ) => {
    const num = rawValue === '' ? null : Math.max(0, Math.min(100, Number(rawValue)));
    const savedFlag = `${field}Saved` as
      | 'sumatif1Saved'
      | 'sumatif2Saved'
      | 'sumatif3Saved'
      | 'stsSaved'
      | 'sasSaved';

    setDraftScores((prev) => {
      const current = prev[siswaId];
      if (!current) return prev;
      return {
        ...prev,
        [siswaId]: {
          ...current,
          [field]: num,
          [savedFlag]: false,
        },
      };
    });
  };

  const saveStudentField = async (
    siswaId: string,
    field: 'sumatif1' | 'sumatif2' | 'sumatif3' | 'sts' | 'sas'
  ) => {
    const current = draftScores[siswaId];
    if (!current) return;
    const savedFlag = `${field}Saved` as
      | 'sumatif1Saved'
      | 'sumatif2Saved'
      | 'sumatif3Saved'
      | 'stsSaved'
      | 'sasSaved';

    const updatedRecord: NilaiSiswa = {
      ...current,
      [savedFlag]: true,
    };

    setDraftScores((prev) => ({ ...prev, [siswaId]: updatedRecord }));

    const nextAll = nilaiList.filter((n) => n.id !== updatedRecord.id);
    nextAll.push(updatedRecord);
    await onSaveNilai(nextAll);
  };

  const handleHitungSisipan = async () => {
    if (!activeAssignment) return;
    const updatedDraft = { ...draftScores };
    const nextRecords: NilaiSiswa[] = [];

    classStudents.forEach((st) => {
      const rec = updatedDraft[st.id];
      if (!rec) return;
      const nilaiSisipan = calculateNilaiSisipan(rec);
      const capaianSisipan = computeCapaianKompetensi(
        nilaiSisipan,
        currentKktp ?? { id: kktpKey, tahunPelajaran, semester, kelas: activeAssignment.kelas, mapel: activeAssignment.guruMataPelajaran, ...kktpForm },
        activeAssignment.guruMataPelajaran,
        profil.kurikulum
      );
      const updatedRec = { ...rec, nilaiSisipan, capaianSisipan };
      updatedDraft[st.id] = updatedRec;
      nextRecords.push(updatedRec);
    });

    setDraftScores(updatedDraft);
    const idsSet = new Set(nextRecords.map((r) => r.id));
    const remaining = nilaiList.filter((n) => !idsSet.has(n.id));
    await onSaveNilai([...remaining, ...nextRecords]);
  };

  const handleHitungAkhir = async () => {
    if (!activeAssignment) return;
    const updatedDraft = { ...draftScores };
    const nextRecords: NilaiSiswa[] = [];

    classStudents.forEach((st) => {
      const rec = updatedDraft[st.id];
      if (!rec) return;
      const nilaiAkhir = calculateNilaiAkhir(rec);
      const capaianAkhir = computeCapaianKompetensi(
        nilaiAkhir,
        currentKktp ?? { id: kktpKey, tahunPelajaran, semester, kelas: activeAssignment.kelas, mapel: activeAssignment.guruMataPelajaran, ...kktpForm },
        activeAssignment.guruMataPelajaran,
        profil.kurikulum
      );
      const updatedRec = { ...rec, nilaiAkhir, capaianAkhir };
      updatedDraft[st.id] = updatedRec;
      nextRecords.push(updatedRec);
    });

    setDraftScores(updatedDraft);
    const idsSet = new Set(nextRecords.map((r) => r.id));
    const remaining = nilaiList.filter((n) => !idsSet.has(n.id));
    await onSaveNilai([...remaining, ...nextRecords]);
  };

  // Auto compute Sisipan when switching to Hasil Sisipan tab
  const handleSwitchTab = async (tab: PenilaianTab) => {
    setActiveTab(tab);
    if (tab === 'hasil_sisipan') {
      await handleHitungSisipan();
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter Tahun Pelajaran, Semester & Status Wali Kelas */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Data Penilaian Rapor Online</h2>
            <p className="text-xs text-slate-500 mt-1">
              Pilih Tahun Pelajaran, Semester, dan Kelas yang diampu untuk mengisi nilai siswa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Tahun Pelajaran
              </label>
              <select
                value={tahunPelajaran}
                onChange={(e) => setTahunPelajaran(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium"
              >
                <option value="2024/2025">2024/2025</option>
                <option value="2025/2026">2025/2026</option>
                <option value="2026/2027">2026/2027</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Semester
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium"
              >
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
              </select>
            </div>
          </div>
        </div>

        {/* Wali Kelas Automatic Status Info */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div className="text-xs font-semibold text-slate-500 mb-1">
            Informasi Wali Kelas (Otomatis dari Menu Wali Kelas Admin)
          </div>
          {myWaliAssignment ? (
            <div className="text-sm text-slate-800">
              Anda ditetapkan sebagai <strong className="text-indigo-700">Wali Kelas {myWaliAssignment.kelas}</strong> — Guru Wali Kelas tercatat: <strong>{myWaliAssignment.namaGuru}</strong>.
            </div>
          ) : (
            <div className="text-sm text-slate-700">
              Status Anda saat ini: <strong>Guru Mata Pelajaran</strong> (bukan Wali Kelas). Daftar Wali Kelas yang ditunjuk Admin:{' '}
              {waliKelas.length === 0 ? (
                <span className="text-slate-500">Belum ada Wali Kelas yang ditetapkan.</span>
              ) : (
                <span className="font-medium text-slate-900">
                  {waliKelas.map((w) => `${w.namaGuru} (${w.kelas})`).join(' · ')}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Mengajar - Row of Large Class & Curriculum Buttons */}
        <div>
          <div className="text-xs font-semibold text-slate-700 mb-2.5">
            Mengajar (Klik Kelas untuk Membuka Penilaian):
          </div>
          {myTeachingAssignments.length === 0 ? (
            <div className="p-5 rounded-xl border border-dashed border-slate-300 text-sm text-slate-500">
              Belum ada kelas yang ditetapkan untuk <strong>{guruName}</strong> pada menu Guru Mata Pelajaran di Admin. Hubungi Admin untuk menugaskan mata pelajaran &amp; kelas.
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {myTeachingAssignments.map((assign) => {
                const isSelected = assign.id === selectedAssignmentId;
                return (
                  <button
                    key={assign.id}
                    type="button"
                    onClick={() => setSelectedAssignmentId(assign.id)}
                    className={`min-w-[210px] px-5 py-4 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                        : 'bg-sky-50/70 hover:bg-indigo-50 border-slate-200 text-slate-900'
                    }`}
                  >
                    <div className="text-base font-bold">{assign.kelas}</div>
                    <div
                      className={`text-xs mt-1 ${
                        isSelected ? 'text-indigo-100' : 'text-slate-600'
                      }`}
                    >
                      {profil.kurikulum || 'Kurikulum Merdeka'}
                    </div>
                    <div
                      className={`text-[11px] mt-1 font-medium ${
                        isSelected ? 'text-indigo-200' : 'text-indigo-700'
                      }`}
                    >
                      {assign.guruMataPelajaran}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Selected Class Assessment Workspace */}
      {activeAssignment && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          {/* Header Penilaian Otomatis */}
          <div className="p-5 rounded-xl bg-indigo-50/60 border border-indigo-100">
            <h3 className="text-sm font-bold text-indigo-950 mb-3">
              Penilaian Untuk:
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs">
              <div>
                <span className="text-slate-500 block">Mata Pelajaran</span>
                <span className="font-semibold text-slate-900">
                  {activeAssignment.guruMataPelajaran}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Pengajar</span>
                <span className="font-semibold text-slate-900">
                  {activeAssignment.namaGuru}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Kurikulum</span>
                <span className="font-semibold text-slate-900">
                  {profil.kurikulum || 'Kurikulum Merdeka'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Kelas</span>
                <span className="font-semibold text-indigo-700">{activeAssignment.kelas}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Semester</span>
                <span className="font-semibold text-slate-900">
                  {semester} ({tahunPelajaran})
                </span>
              </div>
            </div>
          </div>

          {/* Setting Interval KKTP */}
          <form
            onSubmit={handleSaveKktp}
            className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Setting Interval KKTP</h4>
                <p className="text-xs text-slate-500">
                  Atur batas ketuntasan dan deskripsi capaian kompetensi untuk {activeAssignment.guruMataPelajaran}.
                </p>
              </div>
              {kktpSavedNotice && (
                <span className="text-xs font-semibold text-emerald-700">{kktpSavedNotice}</span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Nilai Min KKTP
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={kktpForm.kktpMin}
                  onChange={(e) =>
                    setKktpForm({ ...kktpForm, kktpMin: Number(e.target.value) })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Perlu Bimbingan
                </label>
                <input
                  type="text"
                  value={kktpForm.intervalPerluBimbingan}
                  onChange={(e) =>
                    setKktpForm({ ...kktpForm, intervalPerluBimbingan: e.target.value })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Cukup
                </label>
                <input
                  type="text"
                  value={kktpForm.intervalCukup}
                  onChange={(e) => setKktpForm({ ...kktpForm, intervalCukup: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Baik
                </label>
                <input
                  type="text"
                  value={kktpForm.intervalBaik}
                  onChange={(e) => setKktpForm({ ...kktpForm, intervalBaik: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Sangat Baik
                </label>
                <input
                  type="text"
                  value={kktpForm.intervalSangatBaik}
                  onChange={(e) =>
                    setKktpForm({ ...kktpForm, intervalSangatBaik: e.target.value })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-mono-num"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
              <div className="flex-1">
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Materi / Capaian Pembelajaran Utama (untuk otomatisasi deskripsi rapor)
                </label>
                <input
                  type="text"
                  value={kktpForm.deskripsiCapaian}
                  onChange={(e) =>
                    setKktpForm({ ...kktpForm, deskripsiCapaian: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                Simpan KKTP
              </button>
            </div>
          </form>

          {/* 4 Assessment Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
            {[
              { id: 'ruang_lingkup', label: '1. Ruang Lingkup (Sumatif 1, 2, 3)' },
              { id: 'akhir_semester', label: '2. Akhir Semester (Asesmen STS & SAS)' },
              { id: 'hasil_sisipan', label: '3. Hasil Sisipan' },
              { id: 'hasil_akhir', label: '4. Hasil Akhir' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSwitchTab(t.id as PenilaianTab)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === t.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {classStudents.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
              Belum ada data siswa di kelas {activeAssignment.kelas}. Tambahkan siswa pada Menu Siswa di Admin terlebih dahulu.
            </div>
          ) : (
            <>
              {/* TAB 1: RUANG LINGKUP (Sumatif 1, Sumatif 2, Sumatif 3) */}
              {activeTab === 'ruang_lingkup' && (
                <div className="space-y-8">
                  {/* Sumatif 1 */}
                  <div>
                    <div className="mb-2.5 flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900">
                        Sumatif 1 — Nilai Tugas Siswa (Rentang 0–100)
                      </h4>
                      <span className="text-xs text-slate-500">
                        Klik Simpan agar kotak nilai Tugas Siswa berubah warna hijau.
                      </span>
                    </div>
                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                          <tr>
                            <th className="py-2.5 px-4 w-12 text-center">No</th>
                            <th className="py-2.5 px-4">Nama Siswa</th>
                            <th className="py-2.5 px-4 w-48">Nilai Tugas (Sumatif 1)</th>
                            <th className="py-2.5 px-4 w-36 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {classStudents.map((st, idx) => {
                            const rec = draftScores[st.id];
                            const isSaved = Boolean(rec?.sumatif1Saved);
                            return (
                              <tr key={st.id}>
                                <td className="py-2.5 px-4 text-center font-mono-num text-xs text-slate-500">
                                  {idx + 1}
                                </td>
                                <td className="py-2.5 px-4 font-medium text-slate-900">
                                  {st.namaSiswa}
                                </td>
                                <td className="py-2.5 px-4">
                                  <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={rec?.sumatif1 ?? ''}
                                    onChange={(e) =>
                                      updateDraftField(st.id, 'sumatif1', e.target.value)
                                    }
                                    placeholder="0-100"
                                    className={`w-28 px-3 py-1.5 rounded-lg border text-sm font-mono-num transition-colors ${getScoreColorClasses(
                                      isSaved
                                    )}`}
                                  />
                                </td>
                                <td className="py-2.5 px-4 text-right">
                                  <button
                                    type="button"
                                    onClick={() => saveStudentField(st.id, 'sumatif1')}
                                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                                      isSaved
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                    }`}
                                  >
                                    {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                                    Simpan
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Sumatif 2 */}
                  <div>
                    <div className="mb-2.5 flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900">
                        Sumatif 2 — Nilai Ulangan Siswa (Rentang 0–100)
                      </h4>
                      <span className="text-xs text-slate-500">
                        Klik Simpan agar kotak nilai Ulangan Siswa berubah warna hijau.
                      </span>
                    </div>
                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                          <tr>
                            <th className="py-2.5 px-4 w-12 text-center">No</th>
                            <th className="py-2.5 px-4">Nama Siswa</th>
                            <th className="py-2.5 px-4 w-48">Nilai Ulangan (Sumatif 2)</th>
                            <th className="py-2.5 px-4 w-36 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {classStudents.map((st, idx) => {
                            const rec = draftScores[st.id];
                            const isSaved = Boolean(rec?.sumatif2Saved);
                            return (
                              <tr key={st.id}>
                                <td className="py-2.5 px-4 text-center font-mono-num text-xs text-slate-500">
                                  {idx + 1}
                                </td>
                                <td className="py-2.5 px-4 font-medium text-slate-900">
                                  {st.namaSiswa}
                                </td>
                                <td className="py-2.5 px-4">
                                  <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={rec?.sumatif2 ?? ''}
                                    onChange={(e) =>
                                      updateDraftField(st.id, 'sumatif2', e.target.value)
                                    }
                                    placeholder="0-100"
                                    className={`w-28 px-3 py-1.5 rounded-lg border text-sm font-mono-num transition-colors ${getScoreColorClasses(
                                      isSaved
                                    )}`}
                                  />
                                </td>
                                <td className="py-2.5 px-4 text-right">
                                  <button
                                    type="button"
                                    onClick={() => saveStudentField(st.id, 'sumatif2')}
                                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                                      isSaved
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                    }`}
                                  >
                                    {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                                    Simpan
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Sumatif 3 */}
                  <div>
                    <div className="mb-2.5 flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900">
                        Sumatif 3 — Nilai Ulangan Siswa (Rentang 0–100)
                      </h4>
                      <span className="text-xs text-slate-500">
                        Klik Simpan agar kotak nilai Ulangan Siswa berubah warna hijau.
                      </span>
                    </div>
                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                          <tr>
                            <th className="py-2.5 px-4 w-12 text-center">No</th>
                            <th className="py-2.5 px-4">Nama Siswa</th>
                            <th className="py-2.5 px-4 w-48">Nilai Ulangan (Sumatif 3)</th>
                            <th className="py-2.5 px-4 w-36 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {classStudents.map((st, idx) => {
                            const rec = draftScores[st.id];
                            const isSaved = Boolean(rec?.sumatif3Saved);
                            return (
                              <tr key={st.id}>
                                <td className="py-2.5 px-4 text-center font-mono-num text-xs text-slate-500">
                                  {idx + 1}
                                </td>
                                <td className="py-2.5 px-4 font-medium text-slate-900">
                                  {st.namaSiswa}
                                </td>
                                <td className="py-2.5 px-4">
                                  <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={rec?.sumatif3 ?? ''}
                                    onChange={(e) =>
                                      updateDraftField(st.id, 'sumatif3', e.target.value)
                                    }
                                    placeholder="0-100"
                                    className={`w-28 px-3 py-1.5 rounded-lg border text-sm font-mono-num transition-colors ${getScoreColorClasses(
                                      isSaved
                                    )}`}
                                  />
                                </td>
                                <td className="py-2.5 px-4 text-right">
                                  <button
                                    type="button"
                                    onClick={() => saveStudentField(st.id, 'sumatif3')}
                                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                                      isSaved
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                    }`}
                                  >
                                    {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                                    Simpan
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: AKHIR SEMESTER (STS & SAS) */}
              {activeTab === 'akhir_semester' && (
                <div className="space-y-8">
                  {/* STS */}
                  <div>
                    <div className="mb-2.5 flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900">
                        Sumatif Tengah Semester (STS) — Rentang 0–100
                      </h4>
                      <span className="text-xs text-slate-500">
                        Klik Simpan agar kotak nilai Ulangan Siswa berubah warna hijau.
                      </span>
                    </div>
                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                          <tr>
                            <th className="py-2.5 px-4 w-12 text-center">No</th>
                            <th className="py-2.5 px-4">Nama Siswa</th>
                            <th className="py-2.5 px-4 w-48">Nilai STS</th>
                            <th className="py-2.5 px-4 w-36 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {classStudents.map((st, idx) => {
                            const rec = draftScores[st.id];
                            const isSaved = Boolean(rec?.stsSaved);
                            return (
                              <tr key={st.id}>
                                <td className="py-2.5 px-4 text-center font-mono-num text-xs text-slate-500">
                                  {idx + 1}
                                </td>
                                <td className="py-2.5 px-4 font-medium text-slate-900">
                                  {st.namaSiswa}
                                </td>
                                <td className="py-2.5 px-4">
                                  <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={rec?.sts ?? ''}
                                    onChange={(e) =>
                                      updateDraftField(st.id, 'sts', e.target.value)
                                    }
                                    placeholder="0-100"
                                    className={`w-28 px-3 py-1.5 rounded-lg border text-sm font-mono-num transition-colors ${getScoreColorClasses(
                                      isSaved
                                    )}`}
                                  />
                                </td>
                                <td className="py-2.5 px-4 text-right">
                                  <button
                                    type="button"
                                    onClick={() => saveStudentField(st.id, 'sts')}
                                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                                      isSaved
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                    }`}
                                  >
                                    {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                                    Simpan
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* SAS */}
                  <div>
                    <div className="mb-2.5 flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900">
                        Sumatif Akhir Semester (SAS) — Rentang 0–100
                      </h4>
                      <span className="text-xs text-slate-500">
                        Klik Simpan agar kotak nilai Ulangan Siswa berubah warna hijau.
                      </span>
                    </div>
                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                          <tr>
                            <th className="py-2.5 px-4 w-12 text-center">No</th>
                            <th className="py-2.5 px-4">Nama Siswa</th>
                            <th className="py-2.5 px-4 w-48">Nilai SAS</th>
                            <th className="py-2.5 px-4 w-36 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {classStudents.map((st, idx) => {
                            const rec = draftScores[st.id];
                            const isSaved = Boolean(rec?.sasSaved);
                            return (
                              <tr key={st.id}>
                                <td className="py-2.5 px-4 text-center font-mono-num text-xs text-slate-500">
                                  {idx + 1}
                                </td>
                                <td className="py-2.5 px-4 font-medium text-slate-900">
                                  {st.namaSiswa}
                                </td>
                                <td className="py-2.5 px-4">
                                  <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={rec?.sas ?? ''}
                                    onChange={(e) =>
                                      updateDraftField(st.id, 'sas', e.target.value)
                                    }
                                    placeholder="0-100"
                                    className={`w-28 px-3 py-1.5 rounded-lg border text-sm font-mono-num transition-colors ${getScoreColorClasses(
                                      isSaved
                                    )}`}
                                  />
                                </td>
                                <td className="py-2.5 px-4 text-right">
                                  <button
                                    type="button"
                                    onClick={() => saveStudentField(st.id, 'sas')}
                                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                                      isSaved
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                    }`}
                                  >
                                    {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                                    Simpan
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: HASIL SISIPAN */}
              {activeTab === 'hasil_sisipan' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                    <p>- Nilai diambil dari (rata-rata lingkup materi (NA Sumatif) + STS)/2</p>
                    <p>
                      - Jika Capaian Kompetensi tidak muncul bisa klik Hitung ulang nilai akhir atau klik Tab Hasil Sisipan lagi.
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleHitungSisipan}
                      className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Calculator className="w-4 h-4" />
                      Hitung Nilai Akhir (Sisipan)
                    </button>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                        <tr>
                          <th className="py-3 px-4 w-14 text-center">No</th>
                          <th className="py-3 px-4">Siswa</th>
                          <th className="py-3 px-4 w-36 text-center">Nilai Sisipan</th>
                          <th className="py-3 px-4">Capaian Kompetensi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {classStudents.map((st, idx) => {
                          const rec = draftScores[st.id];
                          return (
                            <tr key={st.id}>
                              <td className="py-3 px-4 text-center font-mono-num text-xs text-slate-500">
                                {idx + 1}
                              </td>
                              <td className="py-3 px-4 font-medium text-slate-900">
                                {st.namaSiswa}
                              </td>
                              <td className="py-3 px-4 text-center font-mono-num font-bold text-indigo-700">
                                {rec?.nilaiSisipan !== null && rec?.nilaiSisipan !== undefined
                                  ? rec.nilaiSisipan
                                  : '-'}
                              </td>
                              <td className="py-3 px-4 text-slate-700 text-xs leading-relaxed">
                                {rec?.capaianSisipan || '-'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 4: HASIL AKHIR */}
              {activeTab === 'hasil_akhir' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 space-y-1">
                    <p>- Hasil yg ditampilkan adalah data perhitungan sebelum ada perubahan nilai.</p>
                    <p>- Klik tombol Hitung ulang nilai sikap, untuk memperbarui nilai.</p>
                    <p>
                      - Nilai diambil dari (rata-rata lingkup materi (NA Sumatif)+Rata-rata akhir semester (NA Sumatif Akhir Semester))/2
                    </p>
                    <p>
                      - Jika Capaian Kompetensi tidak muncul bisa klik Hitung ulang nilai akhir
                    </p>
                  </div>

                  <div className="flex flex-wrap justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={handleHitungAkhir}
                      className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Calculator className="w-4 h-4" />
                      Hitung Ulang Nilai Sikap
                    </button>
                    <button
                      type="button"
                      onClick={handleHitungAkhir}
                      className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Calculator className="w-4 h-4" />
                      Hitung Nilai Akhir
                    </button>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                        <tr>
                          <th className="py-3 px-4 w-14 text-center">No</th>
                          <th className="py-3 px-4">Siswa</th>
                          <th className="py-3 px-4 w-36 text-center">Nilai Akhir</th>
                          <th className="py-3 px-4">Capaian Kompetensi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {classStudents.map((st, idx) => {
                          const rec = draftScores[st.id];
                          return (
                            <tr key={st.id}>
                              <td className="py-3 px-4 text-center font-mono-num text-xs text-slate-500">
                                {idx + 1}
                              </td>
                              <td className="py-3 px-4 font-medium text-slate-900">
                                {st.namaSiswa}
                              </td>
                              <td className="py-3 px-4 text-center font-mono-num font-bold text-emerald-700">
                                {rec?.nilaiAkhir !== null && rec?.nilaiAkhir !== undefined
                                  ? rec.nilaiAkhir
                                  : '-'}
                              </td>
                              <td className="py-3 px-4 text-slate-700 text-xs leading-relaxed">
                                {rec?.capaianAkhir || '-'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
