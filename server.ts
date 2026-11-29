import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import type { DatabaseState, SpreadsheetSyncConfig } from './src/types';

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'arosmk-db.json');

function createInitialDatabase(): DatabaseState {
  return {
    users: [
      {
        id: 'usr-admin-1',
        nama: 'Drs. H. Ahmad Fauzi, M.Pd.',
        role: 'admin',
        username: 'admin',
        password: '123',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'usr-guru-1',
        nama: 'Budi Santoso, S.Kom.',
        role: 'guru',
        username: 'budi',
        password: '123',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'usr-guru-2',
        nama: 'Siti Aminah, S.Pd.',
        role: 'guru',
        username: 'siti',
        password: '123',
        createdAt: new Date().toISOString(),
      },
    ],
    profil: {
      namaSekolah: 'SMK Negeri 1 Nusantara',
      namaKepalaSekolah: 'Drs. H. Ahmad Fauzi, M.Pd.',
      nuptk: '197504122000031004',
      npsn: '20219283',
      akreditasi: 'A',
      kurikulum: 'Kurikulum Merdeka',
      kodePos: '40115',
      alamatSekolah: 'Jl. Pendidikan No. 45, Kota Bandung, Jawa Barat',
      telp: '(022) 4231890',
      logoBase64: '',
    },
    siswa: [
      { id: 'sis-1', namaSiswa: 'Aditya Pratama', jenisKelamin: 'Laki-laki', tingkat: 'X', jurusan: 'PPLG', nomorKelas: '1', kelas: 'X PPLG 1' },
      { id: 'sis-2', namaSiswa: 'Bunga Citra Lestari', jenisKelamin: 'Perempuan', tingkat: 'X', jurusan: 'PPLG', nomorKelas: '1', kelas: 'X PPLG 1' },
      { id: 'sis-3', namaSiswa: 'Cahya Ramadhan', jenisKelamin: 'Laki-laki', tingkat: 'X', jurusan: 'PPLG', nomorKelas: '1', kelas: 'X PPLG 1' },
      { id: 'sis-4', namaSiswa: 'Dewi Anggraini', jenisKelamin: 'Perempuan', tingkat: 'X', jurusan: 'AKL', nomorKelas: '1', kelas: 'X AKL 1' },
      { id: 'sis-5', namaSiswa: 'Eko Wijaya', jenisKelamin: 'Laki-laki', tingkat: 'X', jurusan: 'AKL', nomorKelas: '1', kelas: 'X AKL 1' },
      { id: 'sis-6', namaSiswa: 'Fitri Handayani', jenisKelamin: 'Perempuan', tingkat: 'XI', jurusan: 'MP', nomorKelas: '1', kelas: 'XI MP 1' },
      { id: 'sis-7', namaSiswa: 'Gilang Mahendra', jenisKelamin: 'Laki-laki', tingkat: 'XI', jurusan: 'PPLG', nomorKelas: '2', kelas: 'XI PPLG 2' },
      { id: 'sis-8', namaSiswa: 'Hana Permata Sari', jenisKelamin: 'Perempuan', tingkat: 'XII', jurusan: 'AKL', nomorKelas: '1', kelas: 'XII AKL 1' },
    ],
    guru: [
      { id: 'gur-1', namaGuru: 'Budi Santoso, S.Kom.', jenisKelamin: 'Laki-laki', guruMataPelajaran: 'Pemrograman Web & Perangkat Bergerak' },
      { id: 'gur-2', namaGuru: 'Rina Kusumawati, S.E.', jenisKelamin: 'Perempuan', guruMataPelajaran: 'Akuntansi Keuangan' },
      { id: 'gur-3', namaGuru: 'Siti Aminah, S.Pd.', jenisKelamin: 'Perempuan', guruMataPelajaran: 'Bahasa Indonesia' },
    ],
    mapel: [
      { id: 'mpl-1', kodeMapel: 'PWPB-01', pelajaran: 'Pemrograman Web & Perangkat Bergerak' },
      { id: 'mpl-2', kodeMapel: 'BIN-02', pelajaran: 'Bahasa Indonesia' },
      { id: 'mpl-3', kodeMapel: 'AKK-03', pelajaran: 'Akuntansi Keuangan' },
    ],
    kelasRombel: [
      { id: 'kls-1', kodeKelas: 'X-PPLG-1', kelas: 'X PPLG 1', rombel: 'PPLG 1' },
      { id: 'kls-2', kodeKelas: 'X-AKL-1', kelas: 'X AKL 1', rombel: 'AKL 1' },
      { id: 'kls-3', kodeKelas: 'XI-MP-1', kelas: 'XI MP 1', rombel: 'MP 1' },
      { id: 'kls-4', kodeKelas: 'XI-PPLG-2', kelas: 'XI PPLG 2', rombel: 'PPLG 2' },
      { id: 'kls-5', kodeKelas: 'XII-AKL-1', kelas: 'XII AKL 1', rombel: 'AKL 1' },
    ],
    guruMapel: [
      {
        id: 'gm-1',
        guruId: 'gur-1',
        namaGuru: 'Budi Santoso, S.Kom.',
        jenisKelamin: 'Laki-laki',
        guruMataPelajaran: 'Pemrograman Web & Perangkat Bergerak',
        kodeMapel: 'PWPB-01',
        kelas: 'X PPLG 1',
        tugasTambahan: 'Wali Kelas X PPLG 1',
      },
      {
        id: 'gm-2',
        guruId: 'gur-1',
        namaGuru: 'Budi Santoso, S.Kom.',
        jenisKelamin: 'Laki-laki',
        guruMataPelajaran: 'Pemrograman Web & Perangkat Bergerak',
        kodeMapel: 'PWPB-01',
        kelas: 'XI PPLG 2',
        tugasTambahan: 'Kepala Lab Komputer',
      },
      {
        id: 'gm-3',
        guruId: 'gur-3',
        namaGuru: 'Siti Aminah, S.Pd.',
        jenisKelamin: 'Perempuan',
        guruMataPelajaran: 'Bahasa Indonesia',
        kodeMapel: 'BIN-02',
        kelas: 'X PPLG 1',
        tugasTambahan: 'Pembina OSIS',
      },
      {
        id: 'gm-4',
        guruId: 'gur-3',
        namaGuru: 'Siti Aminah, S.Pd.',
        jenisKelamin: 'Perempuan',
        guruMataPelajaran: 'Bahasa Indonesia',
        kodeMapel: 'BIN-02',
        kelas: 'X AKL 1',
        tugasTambahan: '-',
      },
    ],
    waliKelas: [
      {
        id: 'wk-1',
        guruId: 'gur-1',
        namaGuru: 'Budi Santoso, S.Kom.',
        jenisKelamin: 'Laki-laki',
        guruMataPelajaran: 'Pemrograman Web & Perangkat Bergerak',
        kodeKelas: 'X-PPLG-1',
        rombel: 'PPLG 1',
        kelas: 'X PPLG 1',
        tugasTambahan: 'Wali Kelas X PPLG 1',
      },
      {
        id: 'wk-2',
        guruId: 'gur-2',
        namaGuru: 'Rina Kusumawati, S.E.',
        jenisKelamin: 'Perempuan',
        guruMataPelajaran: 'Akuntansi Keuangan',
        kodeKelas: 'X-AKL-1',
        rombel: 'AKL 1',
        kelas: 'X AKL 1',
        tugasTambahan: 'Wali Kelas X AKL 1',
      },
    ],
    jurnal: [
      {
        id: 'jrn-1',
        guruId: 'gur-1',
        namaGuru: 'Budi Santoso, S.Kom.',
        hariTanggal: 'Senin, 2026-11-23',
        kelas: 'X PPLG 1',
        mataPelajaran: 'Pemrograman Web & Perangkat Bergerak',
        jamKe: '1 - 4',
        capaianPembelajaran: 'Peserta didik mampu merancang antarmuka web responsif berbasis komponen.',
        tujuanPembelajaran: 'Siswa dapat membangun layout Flexbox dan CSS Grid dengan struktur HTML semantik.',
        kbm: 'Diskusi kelompok, demonstrasi kode langsung, dan praktik penyusunan halaman profil sekolah.',
        refleksiAsesmen: 'Sebagian besar siswa aktif; 2 siswa membutuhkan pendampingan tata letak grid.',
        siswaTidakHadir: 'Cahya Ramadhan (Ijin)',
      },
    ],
    kktp: [
      {
        id: '2026/2027__Ganjil__X PPLG 1__Pemrograman Web & Perangkat Bergerak',
        tahunPelajaran: '2026/2027',
        semester: 'Ganjil',
        kelas: 'X PPLG 1',
        mapel: 'Pemrograman Web & Perangkat Bergerak',
        kktpMin: 75,
        intervalPerluBimbingan: '0 - 60',
        intervalCukup: '61 - 74',
        intervalBaik: '75 - 88',
        intervalSangatBaik: '89 - 100',
        deskripsiCapaian: 'perancangan dan pengembangan antarmuka web responsif serta logika pemrograman dasar',
      },
    ],
    nilai: [
      {
        id: '2026/2027__Ganjil__X PPLG 1__Pemrograman Web & Perangkat Bergerak__sis-1',
        tahunPelajaran: '2026/2027',
        semester: 'Ganjil',
        kelas: 'X PPLG 1',
        mapel: 'Pemrograman Web & Perangkat Bergerak',
        guruNama: 'Budi Santoso, S.Kom.',
        siswaId: 'sis-1',
        namaSiswa: 'Aditya Pratama',
        sumatif1: 86,
        sumatif1Saved: true,
        sumatif2: 88,
        sumatif2Saved: true,
        sumatif3: 84,
        sumatif3Saved: true,
        sts: 85,
        stsSaved: true,
        sas: 89,
        sasSaved: true,
        nilaiSisipan: 85.5,
        capaianSisipan: 'Menunjukkan penguasaan yang baik dalam perancangan dan pengembangan antarmuka web responsif serta logika pemrograman dasar.',
        nilaiAkhir: 86.5,
        capaianAkhir: 'Menunjukkan penguasaan yang baik dalam perancangan dan pengembangan antarmuka web responsif serta logika pemrograman dasar.',
      },
      {
        id: '2026/2027__Ganjil__X PPLG 1__Pemrograman Web & Perangkat Bergerak__sis-2',
        tahunPelajaran: '2026/2027',
        semester: 'Ganjil',
        kelas: 'X PPLG 1',
        mapel: 'Pemrograman Web & Perangkat Bergerak',
        guruNama: 'Budi Santoso, S.Kom.',
        siswaId: 'sis-2',
        namaSiswa: 'Bunga Citra Lestari',
        sumatif1: 92,
        sumatif1Saved: true,
        sumatif2: 90,
        sumatif2Saved: true,
        sumatif3: 94,
        sumatif3Saved: true,
        sts: 91,
        stsSaved: true,
        sas: 93,
        sasSaved: true,
        nilaiSisipan: 91.5,
        capaianSisipan: 'Menunjukkan penguasaan sangat baik dan konsisten dalam perancangan dan pengembangan antarmuka web responsif serta logika pemrograman dasar.',
        nilaiAkhir: 92,
        capaianAkhir: 'Menunjukkan penguasaan sangat baik dan konsisten dalam perancangan dan pengembangan antarmuka web responsif serta logika pemrograman dasar.',
      },
    ],
    absensi: [
      {
        id: '2026-11-28__X PPLG 1__sis-1',
        tanggal: '2026-11-28',
        kelas: 'X PPLG 1',
        siswaId: 'sis-1',
        namaSiswa: 'Aditya Pratama',
        status: 'Hadir',
        keterangan: '-',
      },
      {
        id: '2026-11-28__X PPLG 1__sis-2',
        tanggal: '2026-11-28',
        kelas: 'X PPLG 1',
        siswaId: 'sis-2',
        namaSiswa: 'Bunga Citra Lestari',
        status: 'Hadir',
        keterangan: '-',
      },
      {
        id: '2026-11-28__X PPLG 1__sis-3',
        tanggal: '2026-11-28',
        kelas: 'X PPLG 1',
        siswaId: 'sis-3',
        namaSiswa: 'Cahya Ramadhan',
        status: 'Ijin',
        keterangan: 'Keperluan keluarga',
      },
    ],
    syncConfig: defaultSyncConfig(),
  };
}

function defaultSyncConfig(): SpreadsheetSyncConfig {
  return {
    gasWebAppUrl: process.env.GAS_WEB_APP_URL || '',
    spreadsheetId: process.env.GAS_SPREADSHEET_ID || '',
    syncToken: process.env.GAS_SYNC_TOKEN || '',
    autoSync: Boolean(process.env.GAS_WEB_APP_URL),
    lastSyncAt: '',
    lastSyncStatus: 'idle',
    lastSyncMessage: 'Belum terhubung ke Google Spreadsheet.',
  };
}

function readDb(): DatabaseState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  const parsed = JSON.parse(raw) as DatabaseState;
  if (!parsed.syncConfig) {
    parsed.syncConfig = defaultSyncConfig();
  }
  return parsed;
}

function writeDb(db: DatabaseState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

const SHEET_NAME_MAP: Record<string, string> = {
  users: 'Users',
  profil: 'ProfilSekolah',
  siswa: 'Siswa',
  guru: 'Guru',
  mapel: 'Mapel',
  kelasRombel: 'KelasRombel',
  guruMapel: 'GuruMapel',
  waliKelas: 'WaliKelas',
  jurnal: 'JurnalPembelajaran',
  kktp: 'KKTP',
  nilai: 'Nilai',
  absensi: 'Absensi',
};

async function callGasWebhook(
  config: SpreadsheetSyncConfig,
  payload: Record<string, unknown>
): Promise<{
  success: boolean;
  message?: string;
  error?: string;
  spreadsheetId?: string;
  spreadsheetUrl?: string;
  data?: Partial<DatabaseState>;
}> {
  const url = config.gasWebAppUrl?.trim();
  if (!url) {
    return { success: false, error: 'URL Web App Google Apps Script belum diisi.' };
  }
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    redirect: 'follow',
    body: JSON.stringify({
      ...payload,
      token: config.syncToken || '',
      spreadsheetId: config.spreadsheetId || '',
    }),
  });
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return {
      success: false,
      error: `Respons tidak valid dari Google Apps Script (HTTP ${res.status}). Pastikan Web App di-deploy dengan akses "Anyone".`,
    };
  }
}

async function autoSyncIfEnabled(
  db: DatabaseState,
  payload: Record<string, unknown>
): Promise<SpreadsheetSyncConfig> {
  const config = db.syncConfig || defaultSyncConfig();
  if (!config.autoSync || !config.gasWebAppUrl?.trim()) {
    return config;
  }
  try {
    const result = await callGasWebhook(config, payload);
    const updated: SpreadsheetSyncConfig = {
      ...config,
      spreadsheetId: result.spreadsheetId || config.spreadsheetId,
      lastSyncAt: new Date().toISOString(),
      lastSyncStatus: result.success ? 'success' : 'error',
      lastSyncMessage:
        result.message || result.error || (result.success ? 'Tersinkron otomatis.' : 'Gagal sinkron.'),
    };
    db.syncConfig = updated;
    writeDb(db);
    return updated;
  } catch (err) {
    const updated: SpreadsheetSyncConfig = {
      ...config,
      lastSyncAt: new Date().toISOString(),
      lastSyncStatus: 'error',
      lastSyncMessage: `Gagal menghubungi Google Spreadsheet: ${String(err)}`,
    };
    db.syncConfig = updated;
    writeDb(db);
    return updated;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  // Public bootstrap data (school profile + logo for login screen & favicon)
  app.get('/api/bootstrap', (_req, res) => {
    const db = readDb();
    res.json({
      profil: db.profil,
    });
  });

  // Full database state
  app.get('/api/state', (_req, res) => {
    const db = readDb();
    res.json(db);
  });

  // Login
  app.post('/api/auth/login', (req, res) => {
    const { username, password, role } = req.body as {
      username?: string;
      password?: string;
      role?: string;
    };
    const db = readDb();
    const user = db.users.find(
      (u) =>
        u.username.trim().toLowerCase() === (username || '').trim().toLowerCase() &&
        u.password === (password || '') &&
        u.role === role
    );
    if (!user) {
      res.status(401).json({ error: 'Username, password, atau role tidak cocok.' });
      return;
    }
    res.json({
      user: {
        id: user.id,
        nama: user.nama,
        role: user.role,
        username: user.username,
      },
      loginAt: new Date().toISOString(),
    });
  });

  // Register new user
  app.post('/api/auth/register', (req, res) => {
    const { nama, role, username, password } = req.body as {
      nama?: string;
      role?: 'admin' | 'guru';
      username?: string;
      password?: string;
    };
    if (!nama?.trim() || !username?.trim() || !password || !role) {
      res.status(400).json({ error: 'Semua kolom wajib diisi.' });
      return;
    }
    const db = readDb();
    const exists = db.users.some(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase()
    );
    if (exists) {
      res.status(409).json({ error: 'Username sudah digunakan.' });
      return;
    }
    const newUser = {
      id: `usr-${Date.now()}`,
      nama: nama.trim(),
      role,
      username: username.trim(),
      password,
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    if (role === 'guru') {
      const guruExists = db.guru.some(
        (g) => g.namaGuru.trim().toLowerCase() === nama.trim().toLowerCase()
      );
      if (!guruExists) {
        db.guru.push({
          id: `gur-${Date.now()}`,
          namaGuru: nama.trim(),
          jenisKelamin: 'Laki-laki',
          guruMataPelajaran: 'Belum Ditentukan',
        });
      }
    }
    writeDb(db);
    res.json({ success: true, user: { id: newUser.id, nama: newUser.nama, role: newUser.role, username: newUser.username } });
  });

  // Save School Profile (including logoBase64)
  app.put('/api/profil', async (req, res) => {
    const db = readDb();
    db.profil = req.body;
    writeDb(db);
    const syncConfig = await autoSyncIfEnabled(db, {
      action: 'saveProfil',
      profil: db.profil,
    });
    res.json({ success: true, profil: db.profil, syncConfig });
  });

  // Generic collection sync endpoint
  const ALLOWED_COLLECTIONS = [
    'siswa',
    'guru',
    'mapel',
    'kelasRombel',
    'guruMapel',
    'waliKelas',
    'jurnal',
    'kktp',
    'nilai',
    'absensi',
  ] as const;

  app.put('/api/collection/:name', async (req, res) => {
    const name = req.params.name as (typeof ALLOWED_COLLECTIONS)[number];
    if (!ALLOWED_COLLECTIONS.includes(name)) {
      res.status(400).json({ error: 'Koleksi tidak valid.' });
      return;
    }
    const db = readDb();
    const items = req.body.items || [];
    (db[name] as unknown) = items;
    writeDb(db);
    const sheetName = SHEET_NAME_MAP[name];
    const syncConfig = await autoSyncIfEnabled(db, {
      action: 'syncCollection',
      sheetName,
      items,
    });
    res.json({ success: true, items: db[name], syncConfig });
  });

  // Save Vercel <-> Google Spreadsheet Sync Configuration
  app.put('/api/sync-config', (req, res) => {
    const db = readDb();
    const incoming = req.body as Partial<SpreadsheetSyncConfig>;
    db.syncConfig = {
      ...(db.syncConfig || defaultSyncConfig()),
      gasWebAppUrl: incoming.gasWebAppUrl ?? db.syncConfig?.gasWebAppUrl ?? '',
      spreadsheetId: incoming.spreadsheetId ?? db.syncConfig?.spreadsheetId ?? '',
      syncToken: incoming.syncToken ?? db.syncConfig?.syncToken ?? '',
      autoSync: incoming.autoSync ?? db.syncConfig?.autoSync ?? false,
    };
    writeDb(db);
    res.json({ success: true, syncConfig: db.syncConfig });
  });

  // Test connection to Google Spreadsheet Web App
  app.post('/api/sync/test', async (req, res) => {
    const db = readDb();
    const override = req.body as Partial<SpreadsheetSyncConfig>;
    const config: SpreadsheetSyncConfig = {
      ...(db.syncConfig || defaultSyncConfig()),
      ...override,
    };
    try {
      const result = await callGasWebhook(config, { action: 'ping' });
      const nextConfig: SpreadsheetSyncConfig = {
        ...config,
        spreadsheetId: result.spreadsheetId || config.spreadsheetId,
        lastSyncAt: new Date().toISOString(),
        lastSyncStatus: result.success ? 'success' : 'error',
        lastSyncMessage:
          result.message || result.error || (result.success ? 'Koneksi berhasil.' : 'Koneksi gagal.'),
      };
      db.syncConfig = nextConfig;
      writeDb(db);
      res.status(result.success ? 200 : 400).json({
        success: result.success,
        syncConfig: nextConfig,
        spreadsheetUrl: result.spreadsheetUrl,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: `Gagal menghubungkan ke URL Apps Script: ${String(err)}`,
      });
    }
  });

  // Push entire database from Vercel / App -> Google Spreadsheet
  app.post('/api/sync/push', async (req, res) => {
    const db = readDb();
    const override = req.body as Partial<SpreadsheetSyncConfig>;
    const config: SpreadsheetSyncConfig = {
      ...(db.syncConfig || defaultSyncConfig()),
      ...override,
    };
    try {
      const result = await callGasWebhook(config, {
        action: 'syncAll',
        data: {
          users: db.users,
          profil: db.profil,
          siswa: db.siswa,
          guru: db.guru,
          mapel: db.mapel,
          kelasRombel: db.kelasRombel,
          guruMapel: db.guruMapel,
          waliKelas: db.waliKelas,
          jurnal: db.jurnal,
          kktp: db.kktp,
          nilai: db.nilai,
          absensi: db.absensi,
        },
      });
      const nextConfig: SpreadsheetSyncConfig = {
        ...config,
        spreadsheetId: result.spreadsheetId || config.spreadsheetId,
        lastSyncAt: new Date().toISOString(),
        lastSyncStatus: result.success ? 'success' : 'error',
        lastSyncMessage:
          result.message ||
          result.error ||
          (result.success ? 'Seluruh data berhasil dikirim ke Google Spreadsheet.' : 'Gagal push data.'),
      };
      db.syncConfig = nextConfig;
      writeDb(db);
      res.status(result.success ? 200 : 400).json({
        success: result.success,
        syncConfig: nextConfig,
        spreadsheetUrl: result.spreadsheetUrl,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: `Gagal mengirim data ke Google Spreadsheet: ${String(err)}`,
      });
    }
  });

  // Pull entire database from Google Spreadsheet -> Vercel / App
  app.post('/api/sync/pull', async (req, res) => {
    const db = readDb();
    const override = req.body as Partial<SpreadsheetSyncConfig>;
    const config: SpreadsheetSyncConfig = {
      ...(db.syncConfig || defaultSyncConfig()),
      ...override,
    };
    try {
      const result = await callGasWebhook(config, { action: 'getAll' });
      if (!result.success || !result.data) {
        res.status(400).json({
          success: false,
          error: result.error || 'Gagal menarik data dari Google Spreadsheet.',
        });
        return;
      }
      const d = result.data;
      if (Array.isArray(d.users) && d.users.length > 0) db.users = d.users;
      if (d.profil && d.profil.namaSekolah) db.profil = d.profil;
      if (Array.isArray(d.siswa)) db.siswa = d.siswa;
      if (Array.isArray(d.guru)) db.guru = d.guru;
      if (Array.isArray(d.mapel)) db.mapel = d.mapel;
      if (Array.isArray(d.kelasRombel)) db.kelasRombel = d.kelasRombel;
      if (Array.isArray(d.guruMapel)) db.guruMapel = d.guruMapel;
      if (Array.isArray(d.waliKelas)) db.waliKelas = d.waliKelas;
      if (Array.isArray(d.jurnal)) db.jurnal = d.jurnal;
      if (Array.isArray(d.kktp)) db.kktp = d.kktp;
      if (Array.isArray(d.nilai)) db.nilai = d.nilai;
      if (Array.isArray(d.absensi)) db.absensi = d.absensi;

      const nextConfig: SpreadsheetSyncConfig = {
        ...config,
        spreadsheetId: result.spreadsheetId || config.spreadsheetId,
        lastSyncAt: new Date().toISOString(),
        lastSyncStatus: 'success',
        lastSyncMessage: 'Data berhasil ditarik dari Google Spreadsheet.',
      };
      db.syncConfig = nextConfig;
      writeDb(db);
      res.json({ success: true, state: db, spreadsheetUrl: result.spreadsheetUrl });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: `Gagal menarik data dari Google Spreadsheet: ${String(err)}`,
      });
    }
  });

  // Serve Google Apps Script files for download/viewing
  app.get('/api/gas-files', (_req, res) => {
    const codeGsPath = path.resolve(process.cwd(), 'gas', 'Code.gs');
    const indexHtmlPath = path.resolve(process.cwd(), 'gas', 'Index.html');
    const codeGs = fs.existsSync(codeGsPath) ? fs.readFileSync(codeGsPath, 'utf-8') : '';
    const indexHtml = fs.existsSync(indexHtmlPath) ? fs.readFileSync(indexHtmlPath, 'utf-8') : '';
    res.json({ codeGs, indexHtml });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AroSMK server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
