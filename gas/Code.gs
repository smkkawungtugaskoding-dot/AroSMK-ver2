/**
 * ============================================================================
 * AroSMK - Aplikasi Rapor Online SMK
 * File: Code.gs (Google Apps Script & Bridge Integrasi Vercel <-> Spreadsheet)
 * ============================================================================
 * Petunjuk Penggunaan di Google Apps Script:
 * 1. Buka Google Spreadsheet baru atau Google Apps Script (script.google.com).
 * 2. Salin seluruh kode ini ke file Code.gs.
 * 3. Buat file HTML baru bernama "Index" (Index.html) dan salin isi Index.html.
 * 4. Jalankan fungsi setupDatabase() sekali untuk membuat seluruh sheet database.
 * 5. Deploy > New Deployment > Web App > Execute as: Me > Who has access: Anyone.
 * 6. Salin URL Web App (.../exec) ke menu Setting Profil AroSMK di bagian
 *    "Integrasi Otomatis Vercel <-> Google Spreadsheet" atau ke Env Var Vercel
 *    bernama GAS_WEB_APP_URL.
 * ============================================================================
 */

const SHEET_SCHEMA = {
  Users: ['id', 'nama', 'role', 'username', 'password', 'createdAt'],
  ProfilSekolah: [
    'namaSekolah', 'namaKepalaSekolah', 'nuptk', 'npsn',
    'akreditasi', 'kurikulum', 'kodePos', 'alamatSekolah', 'telp', 'logoBase64'
  ],
  Siswa: ['id', 'namaSiswa', 'jenisKelamin', 'tingkat', 'jurusan', 'nomorKelas', 'kelas'],
  Guru: ['id', 'namaGuru', 'jenisKelamin', 'guruMataPelajaran'],
  Mapel: ['id', 'kodeMapel', 'pelajaran'],
  KelasRombel: ['id', 'kodeKelas', 'kelas', 'rombel'],
  GuruMapel: ['id', 'guruId', 'namaGuru', 'jenisKelamin', 'guruMataPelajaran', 'kodeMapel', 'kelas', 'tugasTambahan'],
  WaliKelas: ['id', 'guruId', 'namaGuru', 'jenisKelamin', 'guruMataPelajaran', 'kodeKelas', 'rombel', 'kelas', 'tugasTambahan'],
  JurnalPembelajaran: [
    'id', 'guruId', 'namaGuru', 'hariTanggal', 'kelas', 'mataPelajaran',
    'jamKe', 'capaianPembelajaran', 'tujuanPembelajaran', 'kbm', 'refleksiAsesmen', 'siswaTidakHadir'
  ],
  KKTP: [
    'id', 'tahunPelajaran', 'semester', 'kelas', 'mapel', 'kktpMin',
    'intervalPerluBimbingan', 'intervalCukup', 'intervalBaik', 'intervalSangatBaik', 'deskripsiCapaian'
  ],
  Nilai: [
    'id', 'tahunPelajaran', 'semester', 'kelas', 'mapel', 'guruNama',
    'siswaId', 'namaSiswa', 'sumatif1', 'sumatif1Saved', 'sumatif2', 'sumatif2Saved',
    'sumatif3', 'sumatif3Saved', 'sts', 'stsSaved', 'sas', 'sasSaved',
    'nilaiSisipan', 'capaianSisipan', 'nilaiAkhir', 'capaianAkhir'
  ],
  Absensi: ['id', 'tanggal', 'kelas', 'siswaId', 'namaSiswa', 'status', 'keterangan']
};

/**
 * Mengambil atau membuat Spreadsheet Database AroSMK
 */
function getSpreadsheet_(customSpreadsheetId) {
  const props = PropertiesService.getScriptProperties();
  let ssId = customSpreadsheetId || props.getProperty('AROSMK_SPREADSHEET_ID');
  let ss = null;

  if (customSpreadsheetId) {
    try {
      ss = SpreadsheetApp.openById(customSpreadsheetId);
      props.setProperty('AROSMK_SPREADSHEET_ID', ss.getId());
      return ss;
    } catch (e) {
      ss = null;
    }
  }

  try {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  } catch (e) {
    ss = null;
  }

  if (!ss && ssId) {
    try {
      ss = SpreadsheetApp.openById(ssId);
    } catch (e) {
      ss = null;
    }
  }

  if (!ss) {
    ss = SpreadsheetApp.create('Database_AroSMK_Rapor_Online');
    props.setProperty('AROSMK_SPREADSHEET_ID', ss.getId());
  } else if (!ssId) {
    props.setProperty('AROSMK_SPREADSHEET_ID', ss.getId());
  }

  return ss;
}

/**
 * Membuat seluruh tab sheet dan header kolom database Spreadsheet secara otomatis
 */
function setupDatabase(customSpreadsheetId) {
  const ss = getSpreadsheet_(customSpreadsheetId);
  Object.keys(SHEET_SCHEMA).forEach(function (sheetName) {
    let sheet = ss.getSheetByName(sheetName);
    const headers = SHEET_SCHEMA[sheetName];
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length)
        .setFontWeight('bold')
        .setBackground('#EEF2FF')
        .setFontColor('#1E293B');
      sheet.setFrozenRows(1);
    }
  });

  const defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() === 0) {
    ss.deleteSheet(defaultSheet);
  }

  const profilSheet = ss.getSheetByName('ProfilSekolah');
  if (profilSheet.getLastRow() < 2) {
    profilSheet.appendRow([
      'SMK Negeri 1 Nusantara',
      'Drs. H. Ahmad Fauzi, M.Pd.',
      '197504122000031004',
      '20219283',
      'A',
      'Kurikulum Merdeka',
      '40115',
      'Jl. Pendidikan No. 45, Kota Bandung',
      '(022) 4231890',
      ''
    ]);
  }

  const usersSheet = ss.getSheetByName('Users');
  if (usersSheet.getLastRow() < 2) {
    usersSheet.appendRow([
      'usr-admin-1',
      'Administrator AroSMK',
      'admin',
      'admin',
      'admin123',
      new Date().toISOString()
    ]);
  }

  return {
    success: true,
    spreadsheetUrl: ss.getUrl(),
    spreadsheetId: ss.getId()
  };
}

function jsonOutput_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function verifySyncToken_(token) {
  const expected = PropertiesService.getScriptProperties().getProperty('AROSMK_SYNC_TOKEN');
  if (!expected) return true;
  return String(token || '') === String(expected);
}

/**
 * Entry point GET: mendukung tampilan HTML Web App maupun JSON API (?action=ping / ?action=getAll)
 */
function doGet(e) {
  const action = e && e.parameter ? e.parameter.action : '';
  const customId = e && e.parameter ? e.parameter.spreadsheetId : '';
  const token = e && e.parameter ? e.parameter.token : '';

  if (action) {
    if (!verifySyncToken_(token)) {
      return jsonOutput_({ success: false, error: 'Token sinkronisasi tidak valid.' });
    }
    const info = setupDatabase(customId);
    if (action === 'ping') {
      return jsonOutput_({
        success: true,
        message: 'Terhubung ke Google Spreadsheet AroSMK',
        spreadsheetId: info.spreadsheetId,
        spreadsheetUrl: info.spreadsheetUrl
      });
    }
    if (action === 'getAll') {
      return jsonOutput_({
        success: true,
        spreadsheetId: info.spreadsheetId,
        spreadsheetUrl: info.spreadsheetUrl,
        data: getAllDatabaseData(customId)
      });
    }
    return jsonOutput_({ success: false, error: 'Action GET tidak dikenal.' });
  }

  setupDatabase();
  const profil = getSheetObjects_('ProfilSekolah')[0] || {};
  const template = HtmlService.createTemplateFromFile('Index');
  template.initialProfil = JSON.stringify(profil);
  const output = template.evaluate()
    .setTitle('AroSMK — Aplikasi Rapor Online SMK')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');

  if (profil.logoBase64 && profil.logoBase64.indexOf('http') === 0) {
    output.setFaviconUrl(profil.logoBase64);
  }
  return output;
}

/**
 * Entry point POST: Bridge REST JSON untuk sinkronisasi otomatis Vercel <-> Google Spreadsheet
 */
function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const body = JSON.parse(raw);

    if (!verifySyncToken_(body.token)) {
      return jsonOutput_({ success: false, error: 'Token sinkronisasi tidak valid.' });
    }

    const customId = body.spreadsheetId || '';
    const info = setupDatabase(customId);
    const action = body.action || 'ping';

    if (action === 'ping') {
      return jsonOutput_({
        success: true,
        message: 'Koneksi Vercel <-> Google Spreadsheet berhasil.',
        spreadsheetId: info.spreadsheetId,
        spreadsheetUrl: info.spreadsheetUrl
      });
    }

    if (action === 'getAll') {
      return jsonOutput_({
        success: true,
        spreadsheetId: info.spreadsheetId,
        spreadsheetUrl: info.spreadsheetUrl,
        data: getAllDatabaseData(customId)
      });
    }

    if (action === 'saveProfil' && body.profil) {
      replaceSheetObjects_('ProfilSekolah', [body.profil], customId);
      return jsonOutput_({
        success: true,
        message: 'Profil sekolah tersinkron ke Google Spreadsheet.',
        spreadsheetId: info.spreadsheetId,
        spreadsheetUrl: info.spreadsheetUrl
      });
    }

    if (action === 'syncCollection' && body.sheetName && Array.isArray(body.items)) {
      if (!SHEET_SCHEMA[body.sheetName]) {
        return jsonOutput_({ success: false, error: 'Nama sheet tidak valid: ' + body.sheetName });
      }
      replaceSheetObjects_(body.sheetName, body.items, customId);
      return jsonOutput_({
        success: true,
        message: 'Sheet ' + body.sheetName + ' tersinkron (' + body.items.length + ' baris).',
        spreadsheetId: info.spreadsheetId,
        spreadsheetUrl: info.spreadsheetUrl
      });
    }

    if (action === 'syncAll' && body.data) {
      const d = body.data;
      if (Array.isArray(d.users)) replaceSheetObjects_('Users', d.users, customId);
      if (d.profil) replaceSheetObjects_('ProfilSekolah', [d.profil], customId);
      if (Array.isArray(d.siswa)) replaceSheetObjects_('Siswa', d.siswa, customId);
      if (Array.isArray(d.guru)) replaceSheetObjects_('Guru', d.guru, customId);
      if (Array.isArray(d.mapel)) replaceSheetObjects_('Mapel', d.mapel, customId);
      if (Array.isArray(d.kelasRombel)) replaceSheetObjects_('KelasRombel', d.kelasRombel, customId);
      if (Array.isArray(d.guruMapel)) replaceSheetObjects_('GuruMapel', d.guruMapel, customId);
      if (Array.isArray(d.waliKelas)) replaceSheetObjects_('WaliKelas', d.waliKelas, customId);
      if (Array.isArray(d.jurnal)) replaceSheetObjects_('JurnalPembelajaran', d.jurnal, customId);
      if (Array.isArray(d.kktp)) replaceSheetObjects_('KKTP', d.kktp, customId);
      if (Array.isArray(d.nilai)) replaceSheetObjects_('Nilai', d.nilai, customId);
      if (Array.isArray(d.absensi)) replaceSheetObjects_('Absensi', d.absensi, customId);

      return jsonOutput_({
        success: true,
        message: 'Seluruh database AroSMK berhasil disinkronkan ke Google Spreadsheet.',
        spreadsheetId: info.spreadsheetId,
        spreadsheetUrl: info.spreadsheetUrl
      });
    }

    return jsonOutput_({ success: false, error: 'Action POST tidak dikenal: ' + action });
  } catch (err) {
    return jsonOutput_({ success: false, error: String(err) });
  }
}

/**
 * Helper membaca sheet menjadi Array of Objects
 */
function getSheetObjects_(sheetName, customSpreadsheetId) {
  const ss = getSpreadsheet_(customSpreadsheetId);
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    setupDatabase(customSpreadsheetId);
    sheet = ss.getSheetByName(sheetName);
  }
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  const headers = values[0];
  return values.slice(1).map(function (row) {
    const obj = {};
    headers.forEach(function (key, idx) {
      obj[key] = row[idx];
    });
    return obj;
  });
}

/**
 * Helper menulis ulang seluruh baris pada sheet tertentu
 */
function replaceSheetObjects_(sheetName, rows, customSpreadsheetId) {
  const ss = getSpreadsheet_(customSpreadsheetId);
  let sheet = ss.getSheetByName(sheetName);
  const headers = SHEET_SCHEMA[sheetName];
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  sheet.clearContents();
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#EEF2FF')
    .setFontColor('#1E293B');
  if (rows && rows.length > 0) {
    const matrix = rows.map(function (item) {
      return headers.map(function (h) {
        return item[h] !== undefined && item[h] !== null ? item[h] : '';
      });
    });
    sheet.getRange(2, 1, matrix.length, headers.length).setValues(matrix);
  }
}

/**
 * Mengambil seluruh state database untuk sinkronisasi frontend
 */
function getAllDatabaseData(customSpreadsheetId) {
  setupDatabase(customSpreadsheetId);
  const profilList = getSheetObjects_('ProfilSekolah', customSpreadsheetId);
  return {
    users: getSheetObjects_('Users', customSpreadsheetId),
    profil: profilList[0] || {},
    siswa: getSheetObjects_('Siswa', customSpreadsheetId),
    guru: getSheetObjects_('Guru', customSpreadsheetId),
    mapel: getSheetObjects_('Mapel', customSpreadsheetId),
    kelasRombel: getSheetObjects_('KelasRombel', customSpreadsheetId),
    guruMapel: getSheetObjects_('GuruMapel', customSpreadsheetId),
    waliKelas: getSheetObjects_('WaliKelas', customSpreadsheetId),
    jurnal: getSheetObjects_('JurnalPembelajaran', customSpreadsheetId),
    kktp: getSheetObjects_('KKTP', customSpreadsheetId),
    nilai: getSheetObjects_('Nilai', customSpreadsheetId),
    absensi: getSheetObjects_('Absensi', customSpreadsheetId)
  };
}

function registerUser(payload) {
  const users = getSheetObjects_('Users');
  const exists = users.some(function (u) {
    return String(u.username).toLowerCase() === String(payload.username).toLowerCase();
  });
  if (exists) {
    return { success: false, message: 'Username sudah terdaftar.' };
  }
  const newUser = {
    id: 'usr-' + Date.now(),
    nama: payload.nama,
    role: payload.role,
    username: payload.username,
    password: payload.password,
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  replaceSheetObjects_('Users', users);
  return { success: true, user: newUser };
}

function loginUser(username, password, role) {
  const users = getSheetObjects_('Users');
  const found = users.find(function (u) {
    return String(u.username) === String(username) &&
           String(u.password) === String(password) &&
           String(u.role) === String(role);
  });
  if (!found) {
    return { success: false, message: 'Username, password, atau role tidak sesuai.' };
  }
  return {
    success: true,
    user: {
      id: found.id,
      nama: found.nama,
      role: found.role,
      username: found.username
    }
  };
}

function saveProfilSekolah(profilObj) {
  replaceSheetObjects_('ProfilSekolah', [profilObj]);
  return { success: true, profil: profilObj };
}

function saveCollection(sheetName, items) {
  if (!SHEET_SCHEMA[sheetName]) {
    throw new Error('Sheet tidak valid: ' + sheetName);
  }
  replaceSheetObjects_(sheetName, items);
  return { success: true, count: items.length };
}
