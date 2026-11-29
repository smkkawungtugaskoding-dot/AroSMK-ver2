import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { AbsensiSiswa, KKTPConfig, NilaiSiswa, ProfilSekolah, Siswa } from '../types';

const DEFAULT_FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%234F46E5'/%3E%3Cpath d='M32 14L12 24l20 10 20-10-20-10zm-14 15v11c0 5 6.3 9 14 9s14-4 14-9V29l-14 7-14-7z' fill='%23ffffff'/%3E%3C/svg%3E";

export function updateDocumentFavicon(logoBase64?: string): void {
  const href = logoBase64 && logoBase64.trim() !== '' ? logoBase64 : DEFAULT_FAVICON;
  let link = document.getElementById('app-favicon') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.id = 'app-favicon';
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.type = logoBase64 ? 'image/png' : 'image/svg+xml';
  link.href = href;
}

export function formatLoginTime(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function sortAlphabetically<T>(items: T[], selector: (item: T) => string): T[] {
  return [...items].sort((a, b) =>
    selector(a).localeCompare(selector(b), 'id', { sensitivity: 'base' })
  );
}

export function computeCapaianKompetensi(
  score: number | null,
  kktp: KKTPConfig | undefined,
  mapel: string,
  kurikulum: string
): string {
  if (score === null || Number.isNaN(score)) return '-';
  const minKktp = kktp?.kktpMin ?? 75;
  const materi =
    kktp?.deskripsiCapaian?.trim() ||
    `kompetensi inti dan capaian pembelajaran mata pelajaran ${mapel}`;

  if (kurikulum.toLowerCase().includes('2013')) {
    if (score >= 90) {
      return `Predikat A (Sangat Baik): Sangat menguasai ${materi}.`;
    }
    if (score >= minKktp) {
      return `Predikat B (Baik): Sudah menguasai ${materi} sesuai KKM (${minKktp}).`;
    }
    if (score >= 60) {
      return `Predikat C (Cukup): Cukup menguasai ${materi}, perlu penguatan berkala.`;
    }
    return `Predikat D (Perlu Bimbingan): Memerlukan bimbingan intensif pada ${materi}.`;
  }

  if (score >= 89) {
    return `Menunjukkan penguasaan sangat baik dan konsisten dalam ${materi}.`;
  }
  if (score >= minKktp) {
    return `Menunjukkan penguasaan yang baik dalam ${materi}.`;
  }
  if (score >= 61) {
    return `Cukup memahami ${materi}, namun perlu peningkatan latihan mandiri.`;
  }
  return `Memerlukan bimbingan khusus untuk mencapai ketuntasan pada ${materi}.`;
}

export function exportRowsToXlsx(
  filename: string,
  sheetName: string,
  rows: Record<string, string | number>[]
): void {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export async function parseXlsxFile(file: File): Promise<Record<string, unknown>[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheet = workbook.SheetNames[0];
  if (!firstSheet) return [];
  const worksheet = workbook.Sheets[firstSheet];
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });
}

export function generateAbsensiPdf(params: {
  profil: ProfilSekolah;
  kelas: string;
  periodeLabel: string;
  waliKelasNama: string;
  rows: Array<{
    no: number;
    namaSiswa: string;
    hadir: number;
    sakit: number;
    ijin: number;
    alpha: number;
  }>;
}): void {
  const { profil, kelas, periodeLabel, waliKelasNama, rows } = params;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(profil.namaSekolah || 'SMK', 105, 16, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    `${profil.alamatSekolah || ''} | Telp: ${profil.telp || '-'} | Kode Pos: ${profil.kodePos || '-'}`,
    105,
    22,
    { align: 'center' }
  );
  doc.text(
    `NPSN: ${profil.npsn || '-'} | Akreditasi: ${profil.akreditasi || '-'} | ${profil.kurikulum || ''}`,
    105,
    27,
    { align: 'center' }
  );
  doc.setLineWidth(0.5);
  doc.line(14, 30, 196, 30);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('REKAPITULASI ABSENSI SISWA', 105, 38, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Kelas / Rombel : ${kelas}`, 14, 46);
  doc.text(`Periode        : ${periodeLabel}`, 14, 52);

  autoTable(doc, {
    startY: 57,
    head: [['No', 'Nama Siswa', 'Hadir (H)', 'Sakit (S)', 'Ijin (I)', 'Alpha (A)']],
    body: rows.map((r) => [r.no, r.namaSiswa, r.hadir, r.sakit, r.ijin, r.alpha]),
    styles: { fontSize: 9.5, cellPadding: 3 },
    headStyles: { fillColor: [79, 70, 229], textColor: 255 },
    columnStyles: {
      0: { halign: 'center', cellWidth: 14 },
      2: { halign: 'center', cellWidth: 22 },
      3: { halign: 'center', cellWidth: 22 },
      4: { halign: 'center', cellWidth: 22 },
      5: { halign: 'center', cellWidth: 22 },
    },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 140;
  const sigY = Math.min(finalY + 14, 245);

  doc.setFontSize(10);
  doc.text('Mengetahui,', 14, sigY);
  doc.text('Kepala Sekolah', 14, sigY + 5);
  doc.setFont('helvetica', 'bold');
  doc.text(profil.namaKepalaSekolah || '____________________', 14, sigY + 26);
  doc.setFont('helvetica', 'normal');
  doc.text(`NUPTK. ${profil.nuptk || '-'}`, 14, sigY + 31);

  doc.text('Wali Kelas,', 135, sigY + 5);
  doc.setFont('helvetica', 'bold');
  doc.text(waliKelasNama || '____________________', 135, sigY + 26);

  doc.save(`Rekap_Absensi_${kelas.replace(/\s+/g, '_')}.pdf`);
}

export function generateRaporPdf(params: {
  profil: ProfilSekolah;
  siswa: Siswa;
  tahunPelajaran: string;
  semester: string;
  waliKelasNama: string;
  mapelRows: Array<{
    no: number;
    mapel: string;
    guru: string;
    nilaiAkhir: number | string;
    capaian: string;
  }>;
  absensiSummary: { sakit: number; ijin: number; alpha: number };
}): void {
  const { profil, siswa, tahunPelajaran, semester, waliKelasNama, mapelRows, absensiSummary } = params;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(profil.namaSekolah || 'SMK', 105, 15, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    `${profil.alamatSekolah || ''} | Telp: ${profil.telp || '-'} | Kode Pos: ${profil.kodePos || '-'}`,
    105,
    21,
    { align: 'center' }
  );
  doc.text(
    `NPSN: ${profil.npsn || '-'} | Akreditasi: ${profil.akreditasi || '-'} | ${profil.kurikulum || ''}`,
    105,
    26,
    { align: 'center' }
  );
  doc.setLineWidth(0.5);
  doc.line(14, 29, 196, 29);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('LAPORAN HASIL BELAJAR (RAPOR SISWA)', 105, 37, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Nama Peserta Didik : ${siswa.namaSiswa}`, 14, 46);
  doc.text(`Jenis Kelamin      : ${siswa.jenisKelamin}`, 14, 52);
  doc.text(`Kelas / Jurusan    : ${siswa.kelas}`, 120, 46);
  doc.text(`Tahun / Semester   : ${tahunPelajaran} (${semester})`, 120, 52);

  autoTable(doc, {
    startY: 58,
    head: [['No', 'Mata Pelajaran', 'Nilai Akhir', 'Capaian Kompetensi']],
    body: mapelRows.map((r) => [r.no, `${r.mapel}\n(${r.guru})`, r.nilaiAkhir, r.capaian]),
    styles: { fontSize: 9, cellPadding: 3, valign: 'middle' },
    headStyles: { fillColor: [79, 70, 229], textColor: 255 },
    columnStyles: {
      0: { halign: 'center', cellWidth: 12 },
      1: { cellWidth: 52 },
      2: { halign: 'center', cellWidth: 24 },
      3: { cellWidth: 94 },
    },
  });

  const afterGradesY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 130;

  autoTable(doc, {
    startY: afterGradesY + 6,
    head: [['Ketidakhadiran', 'Jumlah Hari']],
    body: [
      ['Sakit', `${absensiSummary.sakit} hari`],
      ['Ijin', `${absensiSummary.ijin} hari`],
      ['Tanpa Keterangan (Alpha)', `${absensiSummary.alpha} hari`],
    ],
    styles: { fontSize: 9, cellPadding: 2.5 },
    headStyles: { fillColor: [51, 65, 85], textColor: 255 },
    tableWidth: 90,
    margin: { left: 14 },
  });

  const finalY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 190;
  const sigY = Math.min(finalY + 12, 245);

  doc.setFontSize(10);
  doc.text('Mengetahui,', 14, sigY);
  doc.text('Kepala Sekolah', 14, sigY + 5);
  doc.setFont('helvetica', 'bold');
  doc.text(profil.namaKepalaSekolah || '____________________', 14, sigY + 26);
  doc.setFont('helvetica', 'normal');
  doc.text(`NUPTK. ${profil.nuptk || '-'}`, 14, sigY + 31);

  doc.text('Wali Kelas,', 135, sigY + 5);
  doc.setFont('helvetica', 'bold');
  doc.text(waliKelasNama || '____________________', 135, sigY + 26);

  doc.save(`Rapor_${siswa.namaSiswa.replace(/\s+/g, '_')}_${siswa.kelas.replace(/\s+/g, '_')}.pdf`);
}

export function summarizeAbsensiForStudent(
  absensi: AbsensiSiswa[],
  siswaId: string,
  kelas: string
): { hadir: number; sakit: number; ijin: number; alpha: number } {
  const list = absensi.filter((a) => a.siswaId === siswaId && a.kelas === kelas);
  return {
    hadir: list.filter((a) => a.status === 'Hadir').length,
    sakit: list.filter((a) => a.status === 'Sakit').length,
    ijin: list.filter((a) => a.status === 'Ijin').length,
    alpha: list.filter((a) => a.status === 'Alpha').length,
  };
}

export function getScoreColorClasses(saved: boolean): string {
  return saved
    ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold ring-1 ring-emerald-200'
    : 'bg-white border-slate-200 text-slate-900';
}

export function calculateNilaiSisipan(n: NilaiSiswa): number | null {
  const sumatifs = [n.sumatif1, n.sumatif2, n.sumatif3].filter(
    (v): v is number => v !== null && !Number.isNaN(v)
  );
  if (sumatifs.length === 0 && (n.sts === null || Number.isNaN(n.sts))) return null;
  const avgSumatif =
    sumatifs.length > 0 ? sumatifs.reduce((acc, v) => acc + v, 0) / sumatifs.length : 0;
  const stsVal = n.sts ?? 0;
  return Math.round(((avgSumatif + stsVal) / 2) * 10) / 10;
}

export function calculateNilaiAkhir(n: NilaiSiswa): number | null {
  const sumatifs = [n.sumatif1, n.sumatif2, n.sumatif3].filter(
    (v): v is number => v !== null && !Number.isNaN(v)
  );
  const akhirParts = [n.sts, n.sas].filter((v): v is number => v !== null && !Number.isNaN(v));
  if (sumatifs.length === 0 && akhirParts.length === 0) return null;
  const avgSumatif =
    sumatifs.length > 0 ? sumatifs.reduce((acc, v) => acc + v, 0) / sumatifs.length : 0;
  const avgAkhir =
    akhirParts.length > 0 ? akhirParts.reduce((acc, v) => acc + v, 0) / akhirParts.length : 0;
  return Math.round(((avgSumatif + avgAkhir) / 2) * 10) / 10;
}
