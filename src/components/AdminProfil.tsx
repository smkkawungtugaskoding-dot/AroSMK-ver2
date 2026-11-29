import React, { useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Link2,
  RefreshCw,
  Save,
  Upload,
} from 'lucide-react';
import type { DatabaseState, ProfilSekolah, SpreadsheetSyncConfig } from '../types';
import { formatLoginTime } from '../utils/helpers';
import { SchoolLogo } from './SchoolLogo';

interface AdminProfilProps {
  profil: ProfilSekolah;
  syncConfig?: SpreadsheetSyncConfig;
  onSaveProfil: (next: ProfilSekolah) => Promise<void>;
  onSyncConfigChange: (next: SpreadsheetSyncConfig) => void;
  onFullStatePulled: (nextState: DatabaseState) => void;
}

const EMPTY_SYNC: SpreadsheetSyncConfig = {
  gasWebAppUrl: '',
  spreadsheetId: '',
  syncToken: '',
  autoSync: false,
  lastSyncAt: '',
  lastSyncStatus: 'idle',
  lastSyncMessage: 'Belum terhubung ke Google Spreadsheet.',
};

export const AdminProfil: React.FC<AdminProfilProps> = ({
  profil,
  syncConfig,
  onSaveProfil,
  onSyncConfigChange,
  onFullStatePulled,
}) => {
  const [form, setForm] = useState<ProfilSekolah>(profil);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [syncForm, setSyncForm] = useState<SpreadsheetSyncConfig>(syncConfig || EMPTY_SYNC);
  const [syncBusy, setSyncBusy] = useState<'' | 'save' | 'test' | 'push' | 'pull'>('');
  const [syncFeedback, setSyncFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [gasFiles, setGasFiles] = useState<{ codeGs: string; indexHtml: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string>('');

  useEffect(() => {
    setForm(profil);
  }, [profil]);

  useEffect(() => {
    if (syncConfig) {
      setSyncForm(syncConfig);
    }
  }, [syncConfig]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, logoBase64: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await onSaveProfil(form);
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSyncConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSyncBusy('save');
    setSyncFeedback(null);
    try {
      const res = await fetch('/api/sync-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(syncForm),
      });
      const data = (await res.json()) as {
        success?: boolean;
        syncConfig?: SpreadsheetSyncConfig;
      };
      if (data.syncConfig) {
        setSyncForm(data.syncConfig);
        onSyncConfigChange(data.syncConfig);
      }
      setSyncFeedback({
        type: 'success',
        text: 'Konfigurasi integrasi Vercel ↔ Google Spreadsheet berhasil disimpan.',
      });
    } catch {
      setSyncFeedback({
        type: 'error',
        text: 'Gagal menyimpan konfigurasi sinkronisasi.',
      });
    } finally {
      setSyncBusy('');
    }
  };

  const handleTestConnection = async () => {
    setSyncBusy('test');
    setSyncFeedback(null);
    try {
      const res = await fetch('/api/sync/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(syncForm),
      });
      const data = (await res.json()) as {
        success?: boolean;
        error?: string;
        syncConfig?: SpreadsheetSyncConfig;
      };
      if (data.syncConfig) {
        setSyncForm(data.syncConfig);
        onSyncConfigChange(data.syncConfig);
      }
      if (res.ok && data.success) {
        setSyncFeedback({
          type: 'success',
          text: data.syncConfig?.lastSyncMessage || 'Koneksi ke Google Spreadsheet berhasil!',
        });
      } else {
        setSyncFeedback({
          type: 'error',
          text: data.error || data.syncConfig?.lastSyncMessage || 'Gagal terhubung ke Google Spreadsheet.',
        });
      }
    } catch {
      setSyncFeedback({
        type: 'error',
        text: 'Gagal menghubungi endpoint tes koneksi.',
      });
    } finally {
      setSyncBusy('');
    }
  };

  const handlePushAll = async () => {
    setSyncBusy('push');
    setSyncFeedback(null);
    try {
      const res = await fetch('/api/sync/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(syncForm),
      });
      const data = (await res.json()) as {
        success?: boolean;
        error?: string;
        syncConfig?: SpreadsheetSyncConfig;
      };
      if (data.syncConfig) {
        setSyncForm(data.syncConfig);
        onSyncConfigChange(data.syncConfig);
      }
      if (res.ok && data.success) {
        setSyncFeedback({
          type: 'success',
          text:
            data.syncConfig?.lastSyncMessage ||
            'Seluruh data AroSMK berhasil dikirim ke Google Spreadsheet.',
        });
      } else {
        setSyncFeedback({
          type: 'error',
          text: data.error || data.syncConfig?.lastSyncMessage || 'Gagal mengirim data ke Spreadsheet.',
        });
      }
    } catch {
      setSyncFeedback({
        type: 'error',
        text: 'Terjadi kesalahan saat Push data ke Spreadsheet.',
      });
    } finally {
      setSyncBusy('');
    }
  };

  const handlePullAll = async () => {
    setSyncBusy('pull');
    setSyncFeedback(null);
    try {
      const res = await fetch('/api/sync/pull', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(syncForm),
      });
      const data = (await res.json()) as {
        success?: boolean;
        error?: string;
        state?: DatabaseState;
      };
      if (res.ok && data.success && data.state) {
        onFullStatePulled(data.state);
        if (data.state.syncConfig) {
          setSyncForm(data.state.syncConfig);
        }
        setSyncFeedback({
          type: 'success',
          text: 'Data dari Google Spreadsheet berhasil ditarik dan diperbarui di aplikasi.',
        });
      } else {
        setSyncFeedback({
          type: 'error',
          text: data.error || 'Gagal menarik data dari Google Spreadsheet.',
        });
      }
    } catch {
      setSyncFeedback({
        type: 'error',
        text: 'Terjadi kesalahan saat menarik data dari Google Spreadsheet.',
      });
    } finally {
      setSyncBusy('');
    }
  };

  const loadGasFiles = async () => {
    if (gasFiles) return gasFiles;
    const res = await fetch('/api/gas-files');
    const data = (await res.json()) as { codeGs: string; indexHtml: string };
    setGasFiles(data);
    return data;
  };

  const handleDownloadGas = async (target: 'codeGs' | 'indexHtml') => {
    const files = await loadGasFiles();
    const content = target === 'codeGs' ? files.codeGs : files.indexHtml;
    const filename = target === 'codeGs' ? 'Code.gs' : 'Index.html';
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyGas = async (target: 'codeGs' | 'indexHtml') => {
    const files = await loadGasFiles();
    const content = target === 'codeGs' ? files.codeGs : files.indexHtml;
    await navigator.clipboard.writeText(content);
    setCopiedKey(target);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const statusLabel =
    syncForm.lastSyncStatus === 'success'
      ? 'Terhubung & Tersinkron'
      : syncForm.lastSyncStatus === 'error'
        ? 'Gangguan Sinkronisasi'
        : 'Belum Terhubung';

  const statusTone =
    syncForm.lastSyncStatus === 'success'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
      : syncForm.lastSyncStatus === 'error'
        ? 'bg-rose-50 border-rose-200 text-rose-800'
        : 'bg-slate-50 border-slate-200 text-slate-700';

  return (
    <div className="space-y-6">
      {/* 1. Setting Profil Sekolah */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Setting Profil Sekolah</h2>
            <p className="text-xs text-slate-500 mt-1">
              Logo yang disimpan akan otomatis tampil di halaman Login, Sidebar, dan mengubah Favicon browser secara otomatis. Nama Kepala Sekolah terhubung ke Cetak Absen &amp; Cetak Rapor.
            </p>
          </div>
          {savedNotice && (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
              Profil &amp; Favicon Diperbarui
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Logo Upload */}
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-5">
            <SchoolLogo
              logoBase64={form.logoBase64}
              schoolName={form.namaSekolah}
              sizeClass="w-20 h-20"
            />
            <div className="space-y-2">
              <div className="text-sm font-semibold text-slate-900">Logo Sekolah (JPEG, JPG, PNG)</div>
              <p className="text-xs text-slate-500">
                Setelah diunggah dan disimpan, Favicon.ico, halaman Login, dan Sidebar akan otomatis berubah mengikuti logo ini.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <label className="px-4 py-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Pilih File Logo
                  <input
                    type="file"
                    accept=".jpeg,.jpg,.png,image/jpeg,image/png"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                {form.logoBase64 && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, logoBase64: '' }))}
                    className="px-3 py-2 rounded-lg text-xs text-rose-600 hover:bg-rose-50 font-medium"
                  >
                    Hapus Logo
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Nama Sekolah
              </label>
              <input
                type="text"
                required
                value={form.namaSekolah}
                onChange={(e) => setForm({ ...form, namaSekolah: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Nama Kepala Sekolah
              </label>
              <input
                type="text"
                required
                value={form.namaKepalaSekolah}
                onChange={(e) => setForm({ ...form, namaKepalaSekolah: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">NUPTK</label>
              <input
                type="text"
                value={form.nuptk}
                onChange={(e) => setForm({ ...form, nuptk: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-mono-num"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">NPSN</label>
              <input
                type="text"
                value={form.npsn}
                onChange={(e) => setForm({ ...form, npsn: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-mono-num"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Akreditasi
              </label>
              <select
                value={form.akreditasi}
                onChange={(e) =>
                  setForm({ ...form, akreditasi: e.target.value as 'A' | 'B' | 'C' })
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm"
              >
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Kurikulum
              </label>
              <select
                value={form.kurikulum}
                onChange={(e) => setForm({ ...form, kurikulum: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm"
              >
                <option value="Kurikulum Merdeka">Kurikulum Merdeka</option>
                <option value="Kurikulum SMK PK">Kurikulum SMK PK</option>
                <option value="Kurikulum 2013">Kurikulum 2013</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Kode Pos</label>
              <input
                type="text"
                value={form.kodePos}
                onChange={(e) => setForm({ ...form, kodePos: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-mono-num"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Telp</label>
              <input
                type="text"
                value={form.telp}
                onChange={(e) => setForm({ ...form, telp: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-mono-num"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Alamat Sekolah
              </label>
              <textarea
                rows={2}
                value={form.alamatSekolah}
                onChange={(e) => setForm({ ...form, alamatSekolah: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Menyimpan...' : 'Simpan Profil Sekolah'}
            </button>
          </div>
        </form>
      </div>

      {/* 2. Integrasi Otomatis Vercel <-> Google Spreadsheet */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
              <Link2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Integrasi Otomatis Vercel ↔ Google Spreadsheet
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Hubungkan aplikasi web (Vercel / Server) dengan Google Spreadsheet secara real-time melalui Web App Google Apps Script (Code.gs).
              </p>
            </div>
          </div>

          <div className={`px-3.5 py-2 rounded-xl border text-xs ${statusTone}`}>
            <div className="font-semibold">{statusLabel}</div>
            {syncForm.lastSyncAt && (
              <div className="text-[11px] opacity-80 mt-0.5">
                Terakhir: {formatLoginTime(syncForm.lastSyncAt)}
              </div>
            )}
          </div>
        </div>

        {syncFeedback && (
          <div
            className={`px-4 py-3 rounded-xl border text-xs ${
              syncFeedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {syncFeedback.text}
          </div>
        )}

        <form onSubmit={handleSaveSyncConfig} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                URL Web App Google Apps Script (hasil Deploy Code.gs)
              </label>
              <input
                type="url"
                value={syncForm.gasWebAppUrl}
                onChange={(e) => setSyncForm({ ...syncForm, gasWebAppUrl: e.target.value })}
                placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-mono-num"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Google Spreadsheet ID (Opsional / Terisi Otomatis)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={syncForm.spreadsheetId}
                  onChange={(e) => setSyncForm({ ...syncForm, spreadsheetId: e.target.value })}
                  placeholder="Kosongkan untuk dibuat otomatis oleh Code.gs"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-mono-num"
                />
                {syncForm.spreadsheetId && (
                  <a
                    href={`https://docs.google.com/spreadsheets/d/${syncForm.spreadsheetId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Buka Sheet
                  </a>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Token Keamanan Sync (Opsional)
              </label>
              <input
                type="text"
                value={syncForm.syncToken}
                onChange={(e) => setSyncForm({ ...syncForm, syncToken: e.target.value })}
                placeholder="Samakan dengan AROSMK_SYNC_TOKEN di GAS"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-mono-num"
              />
            </div>
          </div>

          {/* Auto-sync Toggle */}
          <label className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-slate-900">
                Sinkronisasi Otomatis (Auto-Sync)
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Setiap perubahan data (Siswa, Guru, Mapel, Wali Kelas, Penilaian, Jurnal, Absensi, dan Profil) langsung dikirim otomatis ke Google Spreadsheet.
              </p>
            </div>
            <input
              type="checkbox"
              checked={syncForm.autoSync}
              onChange={(e) => setSyncForm({ ...syncForm, autoSync: e.target.checked })}
              className="w-5 h-5 accent-indigo-600 rounded cursor-pointer shrink-0 ml-4"
            />
          </label>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={syncBusy !== ''}
                onClick={handleTestConnection}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncBusy === 'test' ? 'animate-spin' : ''}`} />
                {syncBusy === 'test' ? 'Menguji...' : 'Tes Koneksi'}
              </button>

              <button
                type="button"
                disabled={syncBusy !== ''}
                onClick={handlePushAll}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <ArrowUpFromLine className="w-3.5 h-3.5" />
                {syncBusy === 'push' ? 'Mengirim...' : 'Push Semua ke Spreadsheet'}
              </button>

              <button
                type="button"
                disabled={syncBusy !== ''}
                onClick={handlePullAll}
                className="px-4 py-2 rounded-lg bg-sky-50 hover:bg-sky-100 disabled:opacity-50 text-sky-800 border border-sky-200 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <ArrowDownToLine className="w-3.5 h-3.5" />
                {syncBusy === 'pull' ? 'Menarik...' : 'Tarik Data dari Spreadsheet'}
              </button>
            </div>

            <button
              type="submit"
              disabled={syncBusy !== ''}
              className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              {syncBusy === 'save' ? 'Menyimpan...' : 'Simpan Pengaturan Sync'}
            </button>
          </div>
        </form>

        {/* Short Vercel Environment Variable Note */}
        <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-100 text-xs text-slate-700 space-y-1.5">
          <div className="font-bold text-indigo-950">Panduan Singkat Integrasi Vercel ↔ Spreadsheet:</div>
          <p>
            1. Unduh file <code className="font-mono-num font-semibold">Code.gs</code> di bawah, tempel ke Google Apps Script, jalankan <code className="font-mono-num font-semibold">setupDatabase()</code>, lalu pilih <strong>Deploy &gt; New Deployment &gt; Web App</strong> (akses: <em>Anyone</em>).
          </p>
          <p>
            2. Tempel URL <code className="font-mono-num font-semibold">.../exec</code> pada kolom di atas lalu aktifkan <strong>Auto-Sync</strong>, atau tambahkan Environment Variable <code className="font-mono-num font-semibold">GAS_WEB_APP_URL</code> di dashboard Vercel agar otomatis terhubung saat deployment.
          </p>
        </div>
      </div>

      {/* 3. Google Apps Script Database Export Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
              <FileCode2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Script Database Google Spreadsheet (Code.gs &amp; Index.html)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Unduh atau salin file Google Apps Script terbaru (sudah mendukung webhook REST Vercel ↔ Spreadsheet) untuk dipasang pada Google Sheets.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleDownloadGas('codeGs')}
              className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh Code.gs
            </button>
            <button
              type="button"
              onClick={() => handleCopyGas('codeGs')}
              className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              {copiedKey === 'codeGs' ? 'Tersalin!' : 'Salin Code.gs'}
            </button>
            <button
              type="button"
              onClick={() => handleDownloadGas('indexHtml')}
              className="px-3.5 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh Index.html
            </button>
            <button
              type="button"
              onClick={() => handleCopyGas('indexHtml')}
              className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              {copiedKey === 'indexHtml' ? 'Tersalin!' : 'Salin Index.html'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
