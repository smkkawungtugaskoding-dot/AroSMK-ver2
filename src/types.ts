export type UserRole = 'admin' | 'guru';
export type Gender = 'Laki-laki' | 'Perempuan';
export type TingkatKelas = 'X' | 'XI' | 'XII';
export type JurusanSMK = 'AKL' | 'MP' | 'PPLG';
export type NomorKelas = '1' | '2' | '3' | '4' | '5';
export type AbsensiStatus = 'Hadir' | 'Sakit' | 'Ijin' | 'Alpha';

export interface UserAccount {
  id: string;
  nama: string;
  role: UserRole;
  username: string;
  password: string;
  createdAt: string;
}

export interface ProfilSekolah {
  namaSekolah: string;
  namaKepalaSekolah: string;
  nuptk: string;
  npsn: string;
  akreditasi: 'A' | 'B' | 'C';
  kurikulum: string;
  kodePos: string;
  alamatSekolah: string;
  telp: string;
  logoBase64: string;
}

export interface Siswa {
  id: string;
  namaSiswa: string;
  jenisKelamin: Gender;
  tingkat: TingkatKelas;
  jurusan: JurusanSMK;
  nomorKelas: NomorKelas;
  kelas: string;
}

export interface Guru {
  id: string;
  namaGuru: string;
  jenisKelamin: Gender;
  guruMataPelajaran: string;
}

export interface Mapel {
  id: string;
  kodeMapel: string;
  pelajaran: string;
}

export interface KelasRombel {
  id: string;
  kodeKelas: string;
  kelas: string;
  rombel: string;
}

export interface GuruMapelAssignment {
  id: string;
  guruId: string;
  namaGuru: string;
  jenisKelamin: Gender;
  guruMataPelajaran: string;
  kodeMapel: string;
  kelas: string;
  tugasTambahan: string;
}

export interface WaliKelasAssignment {
  id: string;
  guruId: string;
  namaGuru: string;
  jenisKelamin: Gender;
  guruMataPelajaran: string;
  kodeKelas: string;
  rombel: string;
  kelas: string;
  tugasTambahan: string;
}

export interface JurnalPembelajaran {
  id: string;
  guruId: string;
  namaGuru: string;
  hariTanggal: string;
  kelas: string;
  mataPelajaran: string;
  jamKe: string;
  capaianPembelajaran: string;
  tujuanPembelajaran: string;
  kbm: string;
  refleksiAsesmen: string;
  siswaTidakHadir: string;
}

export interface KKTPConfig {
  id: string;
  tahunPelajaran: string;
  semester: string;
  kelas: string;
  mapel: string;
  kktpMin: number;
  intervalPerluBimbingan: string;
  intervalCukup: string;
  intervalBaik: string;
  intervalSangatBaik: string;
  deskripsiCapaian: string;
}

export interface NilaiSiswa {
  id: string;
  tahunPelajaran: string;
  semester: string;
  kelas: string;
  mapel: string;
  guruNama: string;
  siswaId: string;
  namaSiswa: string;
  sumatif1: number | null;
  sumatif1Saved: boolean;
  sumatif2: number | null;
  sumatif2Saved: boolean;
  sumatif3: number | null;
  sumatif3Saved: boolean;
  sts: number | null;
  stsSaved: boolean;
  sas: number | null;
  sasSaved: boolean;
  nilaiSisipan: number | null;
  capaianSisipan: string;
  nilaiAkhir: number | null;
  capaianAkhir: string;
}

export interface AbsensiSiswa {
  id: string;
  tanggal: string;
  kelas: string;
  siswaId: string;
  namaSiswa: string;
  status: AbsensiStatus;
  keterangan: string;
}

export interface SpreadsheetSyncConfig {
  gasWebAppUrl: string;
  spreadsheetId: string;
  syncToken: string;
  autoSync: boolean;
  lastSyncAt: string;
  lastSyncStatus: 'idle' | 'success' | 'error';
  lastSyncMessage: string;
}

export interface DatabaseState {
  users: UserAccount[];
  profil: ProfilSekolah;
  siswa: Siswa[];
  guru: Guru[];
  mapel: Mapel[];
  kelasRombel: KelasRombel[];
  guruMapel: GuruMapelAssignment[];
  waliKelas: WaliKelasAssignment[];
  jurnal: JurnalPembelajaran[];
  kktp: KKTPConfig[];
  nilai: NilaiSiswa[];
  absensi: AbsensiSiswa[];
  syncConfig?: SpreadsheetSyncConfig;
}
