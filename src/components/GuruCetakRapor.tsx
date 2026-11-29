import React, { useMemo, useState } from 'react';
import { Download, Eye, Printer, X } from 'lucide-react';
import type {
  AbsensiSiswa,
  GuruMapelAssignment,
  NilaiSiswa,
  ProfilSekolah,
  Siswa,
  WaliKelasAssignment,
} from '../types';
import {
  exportRowsToXlsx,
  generateRaporPdf,
  sortAlphabetically,
  summarizeAbsensiForStudent,
} from '../utils/helpers';
import { SchoolLogo } from './SchoolLogo';

interface GuruCetakRaporProps {
  waliAssignment: WaliKelasAssignment;
  profil: ProfilSekolah;
  siswa: Siswa[];
  guruMapel: GuruMapelAssignment[];
  nilai: NilaiSiswa[];
  absensi: AbsensiSiswa[];
}

export const GuruCetakRapor: React.FC<GuruCetakRaporProps> = ({
  waliAssignment,
  profil,
  siswa,
  guruMapel,
  nilai,
  absensi,
}) => {
  const [tahunPelajaran, setTahunPelajaran] = useState('2026/2027');
  const [semester, setSemester] = useState('Ganjil');
  const [selectedKelas] = useState(waliAssignment.kelas);

  const classStudents = useMemo(() => {
    return sortAlphabetically(
      siswa.filter((s) => s.kelas === selectedKelas),
      (s) => s.namaSiswa
    );
  }, [siswa, selectedKelas]);

  const [selectedSiswaId, setSelectedSiswaId] = useState<string>(classStudents[0]?.id || '');
  const [showPreview, setShowPreview] = useState(false);

  const selectedStudent = useMemo(() => {
    return (
      classStudents.find((s) => s.id === selectedSiswaId) ||
      classStudents[0] ||
      null
    );
  }, [classStudents, selectedSiswaId]);

  // All subjects assigned to this homeroom class
  const classSubjects = useMemo(() => {
    return guruMapel.filter((gm) => gm.kelas === selectedKelas);
  }, [guruMapel, selectedKelas]);

  const studentGrades = useMemo(() => {
    if (!selectedStudent) return [];
    const subjectNames = Array.from(
      new Set([
        ...classSubjects.map((c) => c.guruMataPelajaran),
        ...nilai
          .filter(
            (n) =>
              n.kelas === selectedKelas &&
              n.siswaId === selectedStudent.id &&
              n.tahunPelajaran === tahunPelajaran &&
              n.semester === semester
          )
          .map((n) => n.mapel),
      ])
    );

    return subjectNames.map((mapelName, idx) => {
      const assign = classSubjects.find((c) => c.guruMataPelajaran === mapelName);
      const record = nilai.find(
        (n) =>
          n.kelas === selectedKelas &&
          n.siswaId === selectedStudent.id &&
          n.mapel === mapelName &&
          n.tahunPelajaran === tahunPelajaran &&
          n.semester === semester
      );
      return {
        no: idx + 1,
        mapel: mapelName,
        guru: assign?.namaGuru || record?.guruNama || '-',
        nilaiAkhir:
          record?.nilaiAkhir !== null && record?.nilaiAkhir !== undefined
            ? record.nilaiAkhir
            : '-',
        capaian: record?.capaianAkhir || 'Nilai akhir belum dihitung oleh guru mapel.',
      };
    });
  }, [classSubjects, nilai, selectedKelas, selectedStudent, tahunPelajaran, semester]);

  const absensiSummary = useMemo(() => {
    if (!selectedStudent) return { hadir: 0, sakit: 0, ijin: 0, alpha: 0 };
    return summarizeAbsensiForStudent(absensi, selectedStudent.id, selectedKelas);
  }, [absensi, selectedStudent, selectedKelas]);

  const handleDownloadPdf = () => {
    if (!selectedStudent) return;
    generateRaporPdf({
      profil,
      siswa: selectedStudent,
      tahunPelajaran,
      semester,
      waliKelasNama: waliAssignment.namaGuru,
      mapelRows: studentGrades,
      absensiSummary,
    });
  };

  const handleDownloadXlsx = () => {
    if (!selectedStudent) return;
    const rows = studentGrades.map((g) => ({
      No: g.no,
      'Nama Siswa': selectedStudent.namaSiswa,
      Kelas: selectedStudent.kelas,
      'Tahun Pelajaran': tahunPelajaran,
      Semester: semester,
      'Mata Pelajaran': g.mapel,
      'Guru Pengajar': g.guru,
      'Nilai Akhir': g.nilaiAkhir,
      'Capaian Kompetensi': g.capaian,
    }));
    exportRowsToXlsx(
      `Rapor_${selectedStudent.namaSiswa.replace(/\s+/g, '_')}.xlsx`,
      'Rapor Siswa',
      rows
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Menu Cetak Rapor Siswa</h2>
            <p className="text-xs text-slate-500 mt-1">
              Rekap otomatis seluruh nilai akhir mata pelajaran dan capaian kompetensi dari semua guru pengajar kelas {selectedKelas}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={!selectedStudent}
              onClick={() => setShowPreview(true)}
              className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" />
              Print Preview
            </button>

            <button
              type="button"
              disabled={!selectedStudent}
              onClick={handleDownloadPdf}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              Cetak Rapor (PDF)
            </button>

            <button
              type="button"
              disabled={!selectedStudent}
              onClick={handleDownloadXlsx}
              className="px-4 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 disabled:opacity-40 text-emerald-800 border border-emerald-200 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              Download (.xlsx)
            </button>
          </div>
        </div>

        {/* Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5 p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Kelas</label>
            <input
              type="text"
              readOnly
              value={selectedKelas}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-indigo-700"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Pilih Nama Siswa
            </label>
            <select
              value={selectedStudent?.id || ''}
              onChange={(e) => setSelectedSiswaId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
            >
              {classStudents.length === 0 ? (
                <option value="">Belum ada siswa</option>
              ) : (
                classStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.namaSiswa}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Tahun Pelajaran
            </label>
            <select
              value={tahunPelajaran}
              onChange={(e) => setTahunPelajaran(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
            >
              <option value="2024/2025">2024/2025</option>
              <option value="2025/2026">2025/2026</option>
              <option value="2026/2027">2026/2027</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Semester</label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
            >
              <option value="Ganjil">Ganjil</option>
              <option value="Genap">Genap</option>
            </select>
          </div>
        </div>

        {/* Grades Summary Table */}
        {!selectedStudent ? (
          <div className="py-10 text-center text-sm text-slate-400">
            Belum ada data siswa di kelas {selectedKelas}.
          </div>
        ) : (
          <div className="space-y-5">
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 w-12 text-center">No</th>
                    <th className="py-3 px-4">Mata Pelajaran</th>
                    <th className="py-3 px-4">Guru Mapel</th>
                    <th className="py-3 px-4 text-center w-28">Nilai Akhir</th>
                    <th className="py-3 px-4">Capaian Kompetensi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentGrades.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        Belum ada mata pelajaran yang ditugaskan untuk kelas {selectedKelas}.
                      </td>
                    </tr>
                  ) : (
                    studentGrades.map((g) => (
                      <tr key={g.mapel}>
                        <td className="py-3 px-4 text-center font-mono-num text-xs text-slate-500">
                          {g.no}
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-900">{g.mapel}</td>
                        <td className="py-3 px-4 text-slate-600 text-xs">{g.guru}</td>
                        <td className="py-3 px-4 text-center font-mono-num font-bold text-indigo-700">
                          {g.nilaiAkhir}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-700 leading-relaxed">
                          {g.capaian}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-200 text-xs text-slate-700">
              <div>
                <p>Mengetahui,</p>
                <p className="font-semibold text-slate-900">
                  Kepala Sekolah {profil.namaSekolah}
                </p>
                <div className="mt-10 font-bold text-slate-900 text-sm">
                  {profil.namaKepalaSekolah || '-'}
                </div>
                <p className="font-mono-num text-slate-500">NUPTK. {profil.nuptk || '-'}</p>
              </div>
              <div className="sm:text-right">
                <p>Wali Kelas {selectedKelas},</p>
                <div className="mt-12 font-bold text-slate-900 text-sm">
                  {waliAssignment.namaGuru}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Print Preview Modal */}
      {showPreview && selectedStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-4xl rounded-2xl border border-slate-200 shadow-xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between no-print">
              <h3 className="text-sm font-bold text-slate-900">
                Print Preview — Rapor {selectedStudent.namaSiswa}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-8 space-y-6 text-slate-900">
              {/* Kop Sekolah */}
              <div className="flex items-center gap-4 pb-4 border-b-2 border-slate-800">
                <SchoolLogo
                  logoBase64={profil.logoBase64}
                  schoolName={profil.namaSekolah}
                  sizeClass="w-16 h-16"
                />
                <div className="flex-1 text-center">
                  <h2 className="text-lg font-bold uppercase tracking-wide">
                    {profil.namaSekolah}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {profil.alamatSekolah} · Kode Pos {profil.kodePos} · Telp {profil.telp}
                  </p>
                  <p className="text-xs text-slate-600">
                    NPSN: {profil.npsn} · Akreditasi {profil.akreditasi} · {profil.kurikulum}
                  </p>
                </div>
              </div>

              <div className="text-center">
                <h3 className="text-base font-bold uppercase">
                  Laporan Hasil Belajar Peserta Didik (Rapor)
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <div>
                    Nama Siswa : <strong>{selectedStudent.namaSiswa}</strong>
                  </div>
                  <div>Jenis Kelamin : {selectedStudent.jenisKelamin}</div>
                </div>
                <div className="space-y-1">
                  <div>
                    Kelas / Jurusan : <strong>{selectedStudent.kelas}</strong>
                  </div>
                  <div>
                    Tahun / Semester : {tahunPelajaran} ({semester})
                  </div>
                </div>
              </div>

              <table className="w-full border border-slate-400 text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-400 py-2 px-2 w-10 text-center">No</th>
                    <th className="border border-slate-400 py-2 px-3 text-left">Mata Pelajaran</th>
                    <th className="border border-slate-400 py-2 px-2 w-20 text-center">Nilai</th>
                    <th className="border border-slate-400 py-2 px-3 text-left">
                      Capaian Kompetensi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {studentGrades.map((g) => (
                    <tr key={g.mapel}>
                      <td className="border border-slate-400 py-2 px-2 text-center font-mono-num">
                        {g.no}
                      </td>
                      <td className="border border-slate-400 py-2 px-3">
                        <div className="font-semibold">{g.mapel}</div>
                        <div className="text-[11px] text-slate-500">{g.guru}</div>
                      </td>
                      <td className="border border-slate-400 py-2 px-2 text-center font-mono-num font-bold">
                        {g.nilaiAkhir}
                      </td>
                      <td className="border border-slate-400 py-2 px-3">{g.capaian}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <table className="w-64 border border-slate-400 text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-400 py-1.5 px-3 text-left" colSpan={2}>
                      Ketidakhadiran
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-slate-400 py-1.5 px-3">Sakit</td>
                    <td className="border border-slate-400 py-1.5 px-3 font-mono-num">
                      {absensiSummary.sakit} hari
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 py-1.5 px-3">Ijin</td>
                    <td className="border border-slate-400 py-1.5 px-3 font-mono-num">
                      {absensiSummary.ijin} hari
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 py-1.5 px-3">Tanpa Keterangan</td>
                    <td className="border border-slate-400 py-1.5 px-3 font-mono-num">
                      {absensiSummary.alpha} hari
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="grid grid-cols-2 gap-8 pt-6 text-xs">
                <div>
                  <p>Mengetahui,</p>
                  <p>Kepala Sekolah</p>
                  <div className="mt-14 font-bold underline">
                    {profil.namaKepalaSekolah || '____________________'}
                  </div>
                  <p className="font-mono-num">NUPTK. {profil.nuptk || '-'}</p>
                </div>
                <div className="text-right">
                  <p>Wali Kelas {selectedKelas},</p>
                  <div className="mt-16 font-bold underline">{waliAssignment.namaGuru}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
