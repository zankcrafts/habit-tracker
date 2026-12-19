import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Minus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sliders,
  FolderKanban,
  ListChecks,
  ShieldAlert,
  Download,
  Upload,
  FlaskConical,
  RotateCcw,
  Sparkles,
  Smartphone,
} from 'lucide-react';
import {
  CATEGORY_COLOR_OPTIONS,
  MAX_HABIT_NAME_LENGTH,
} from '../data/seed.js';
import { ID } from '../i18n/id.js';
import { ConfirmDialog } from './ConfirmDialog.jsx';

export function Pengaturan({
  state,
  pwa,
  onUpdateSettings,
  onUpdateCategory,
  onAddCategory,
  onDeleteCategory,
  onAddHabit,
  onUpdateHabit,
  onDeleteHabit,
  onMoveHabit,
  onExportBackup,
  onImportBackup,
  onRequestSimulation,
  onRequestReset,
  onRepeatOnboarding,
}) {
  const { settings, habits, meta } = state;
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitCategory, setNewHabitCategory] = useState(
    settings.kategori[0]?.id || 'kat-1',
  );
  const [newHabitTarget, setNewHabitTarget] = useState('24');
  const [newHabitNote, setNewHabitNote] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteCatTarget, setDeleteCatTarget] = useState(null);
  const [tahunDraft, setTahunDraft] = useState(String(settings.tahun));
  const fileInputRef = useRef(null);

  useEffect(() => {
    setTahunDraft(String(settings.tahun));
  }, [settings.tahun]);

  const handleTahunChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    setTahunDraft(raw);
    const yr = Number(raw);
    if (raw.length === 4 && yr >= 2000 && yr <= 2100) {
      onUpdateSettings({ tahun: yr });
    }
  };

  const handleTahunBlur = () => {
    const yr = Number(tahunDraft);
    if (tahunDraft.length === 4 && yr >= 2000 && yr <= 2100) {
      onUpdateSettings({ tahun: yr });
      setTahunDraft(String(yr));
    } else {
      setTahunDraft(String(settings.tahun));
    }
  };

  const stepTahun = (delta) => {
    const next = Math.min(2100, Math.max(2000, Number(settings.tahun) + delta));
    onUpdateSettings({ tahun: next });
    setTahunDraft(String(next));
  };

  const handleAddHabit = (e) => {
    e.preventDefault();
    const trimmed = newHabitName.trim();
    if (!trimmed) return;
    onAddHabit({
      kategoriId: newHabitCategory,
      nama: trimmed.slice(0, MAX_HABIT_NAME_LENGTH),
      targetPerBulan: Math.max(0, Number(newHabitTarget) || 0),
      catatan: newHabitNote.trim(),
    });
    setNewHabitName('');
    setNewHabitTarget('24');
    setNewHabitNote('');
  };

  const formattedLastBackup = meta?.terakhirBackup
    ? new Date(meta.terakhirBackup).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div className="space-y-6 animate-fade-slide">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {ID.settings.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {ID.settings.subtitle}
        </p>
      </div>

      {/* Data & Cadangan (Mudah ditemukan!) */}
      <section className="surface-card p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70">
          <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Penyimpanan Lokal di Perangkat Ini
            </p>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              {ID.settings.dataWarning}
            </p>
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 mt-1.5">
              {formattedLastBackup
                ? ID.settings.lastBackup(formattedLastBackup)
                : ID.settings.neverBackup}
            </p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImportBackup(file);
            e.target.value = '';
          }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={onExportBackup}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold shadow-sm transition"
          >
            <Download className="h-4 w-4" />
            <span>{ID.settings.saveBackup}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-2xl border border-teal-300 dark:border-teal-700 text-teal-700 dark:text-teal-300 bg-teal-50/70 dark:bg-teal-950/40 hover:bg-teal-100 text-sm font-bold transition"
          >
            <Upload className="h-4 w-4" />
            <span>{ID.settings.restoreBackup}</span>
          </button>

          <button
            type="button"
            onClick={onRequestSimulation}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-2xl border border-violet-300 dark:border-violet-700 text-violet-700 dark:text-violet-300 bg-violet-50/70 dark:bg-violet-950/40 hover:bg-violet-100 text-sm font-bold transition"
          >
            <FlaskConical className="h-4 w-4" />
            <span>{ID.settings.loadSample}</span>
          </button>

          {pwa.canInstall && (
            <button
              type="button"
              onClick={pwa.promptInstall}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold transition"
            >
              <Smartphone className="h-4 w-4" />
              <span>{ID.install.button}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onRepeatOnboarding}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-2xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition"
          >
            <Sparkles className="h-4 w-4" />
            <span>{ID.settings.repeatOnboarding}</span>
          </button>

          <button
            type="button"
            onClick={onRequestReset}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-2xl border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 bg-rose-50/60 dark:bg-rose-950/30 hover:bg-rose-100 text-sm font-bold transition"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{ID.settings.deleteAll}</span>
          </button>
        </div>

        {!pwa.isStandalone && pwa.isIOS && (
          <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            <strong>{ID.install.iosTitle}:</strong> {ID.install.iosStep}
          </div>
        )}
      </section>

      {/* Pengaturan Umum */}
      <section className="surface-card p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="h-9 w-9 rounded-xl bg-teal-100 dark:bg-teal-950/70 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Sliders className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Pengaturan Umum
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Judul, tahun aktif, tema tampilan, simbol centang, dan batas status.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Judul Tracker
            </label>
            <input
              type="text"
              maxLength={60}
              value={settings.judul}
              onChange={(e) => onUpdateSettings({ judul: e.target.value })}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Tahun Aktif
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepTahun(-1)}
                disabled={settings.tahun <= 2000}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 transition shrink-0"
                aria-label="Kurangi tahun"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                value={tahunDraft}
                onChange={handleTahunChange}
                onBlur={handleTahunBlur}
                aria-label="Tahun Aktif"
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-center text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <button
                type="button"
                onClick={() => stepTahun(1)}
                disabled={settings.tahun >= 2100}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 transition shrink-0"
                aria-label="Tambah tahun"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Tema Tampilan
            </label>
            <select
              value={settings.tema || 'auto'}
              onChange={(e) => onUpdateSettings({ tema: e.target.value })}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="auto">Otomatis (ikut HP)</option>
              <option value="terang">Terang</option>
              <option value="gelap">Gelap</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Simbol Selesai
              </label>
              <input
                type="text"
                maxLength={3}
                value={settings.simbolSelesai}
                onChange={(e) => onUpdateSettings({ simbolSelesai: e.target.value })}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-center font-bold text-emerald-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Simbol Terlewat
              </label>
              <input
                type="text"
                maxLength={3}
                value={settings.simbolTerlewat}
                onChange={(e) => onUpdateSettings({ simbolTerlewat: e.target.value })}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-center font-bold text-rose-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Sangat Baik (≥ %)
              </label>
              <input
                type="number"
                min={0}
                max={200}
                value={settings.batasSangatBaik}
                onChange={(e) =>
                  onUpdateSettings({ batasSangatBaik: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Cukup Baik (≥ %)
              </label>
              <input
                type="number"
                min={0}
                max={200}
                value={settings.batasCukupBaik}
                onChange={(e) =>
                  onUpdateSettings({ batasCukupBaik: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Kategori (Dinamis, bisa tambah & hapus) */}
      <section className="surface-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-violet-100 dark:bg-violet-950/70 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <FolderKanban className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Kategori Kebiasaan ({settings.kategori.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tambah kategori baru, atur nama, deskripsi, emoji, dan warna sesuka hati.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAddCategory({ nama: '', deskripsi: '', emoji: '✨' })}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold shadow-sm transition shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Kategori</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {settings.kategori.map((cat, idx) => (
            <div
              key={cat.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Kategori {idx + 1}
                </span>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    {CATEGORY_COLOR_OPTIONS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => onUpdateCategory(cat.id, { warna: hex })}
                        className={`h-5 w-5 rounded-full transition ${
                          cat.warna === hex ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white' : ''
                        }`}
                        style={{ backgroundColor: hex }}
                        aria-label={`Pilih warna ${hex}`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteCatTarget(cat)}
                    disabled={settings.kategori.length <= 1}
                    className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 disabled:opacity-30 disabled:cursor-not-allowed transition"
                    aria-label="Hapus kategori"
                    title="Hapus kategori"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={2}
                  value={cat.emoji || ''}
                  onChange={(e) => onUpdateCategory(cat.id, { emoji: e.target.value })}
                  className="w-12 min-h-[42px] text-center text-lg rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  aria-label={`Emoji kategori ${idx + 1}`}
                />
                <input
                  type="text"
                  maxLength={40}
                  value={cat.nama}
                  onChange={(e) => onUpdateCategory(cat.id, { nama: e.target.value })}
                  placeholder={`Nama kategori ${idx + 1} (opsional)`}
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <input
                type="text"
                maxLength={120}
                value={cat.deskripsi || ''}
                onChange={(e) => onUpdateCategory(cat.id, { deskripsi: e.target.value })}
                placeholder="Deskripsi singkat kategori..."
                className="w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Master Kebiasaan (Tanpa batas tetap) */}
      <section className="surface-card overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <ListChecks className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Daftar Kebiasaan ({habits.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tambah sebanyak yang kamu butuhkan. Perubahan berlaku ke semua bulan (kecuali yang dikustomisasi khusus di halaman Bulanan).
            </p>
          </div>
        </div>

        {/* Tambah Kebiasaan */}
        <form
          onSubmit={handleAddHabit}
          className="p-4 sm:p-5 bg-slate-50/80 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-3">
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              Kategori
            </label>
            <select
              value={newHabitCategory}
              onChange={(e) => setNewHabitCategory(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {settings.kategori.map((cat, idx) => (
                <option key={cat.id} value={cat.id}>
                  {cat.emoji} {cat.nama.trim() || `(Kategori ${idx + 1})`}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-4">
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              Nama Kebiasaan (maks. {MAX_HABIT_NAME_LENGTH} karakter)
            </label>
            <input
              type="text"
              maxLength={MAX_HABIT_NAME_LENGTH}
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              placeholder="Contoh: Jalan kaki 30 menit"
              required
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div className="md:col-span-1">
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              Target
            </label>
            <input
              type="number"
              min={0}
              max={31}
              value={newHabitTarget}
              onChange={(e) => setNewHabitTarget(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs text-center font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              Catatan / Waktu
            </label>
            <input
              type="text"
              maxLength={100}
              value={newHabitNote}
              onChange={(e) => setNewHabitNote(e.target.value)}
              placeholder="Opsional..."
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={!newHabitName.trim()}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white disabled:opacity-40 transition"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah</span>
            </button>
          </div>
        </form>

        {/* Tabel Kebiasaan */}
        <div className="overflow-x-auto">
          {habits.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Belum ada kebiasaan. Tambahkan lewat formulir di atas ya!
            </div>
          ) : (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  <th className="px-3 py-3 text-center w-10">No</th>
                  <th className="px-3 py-3 text-left min-w-[165px]">Kategori</th>
                  <th className="px-3 py-3 text-left min-w-[210px]">Nama Kebiasaan</th>
                  <th className="px-3 py-3 text-center w-24">Target/Bln</th>
                  <th className="px-3 py-3 text-left min-w-[190px]">Catatan</th>
                  <th className="px-3 py-3 text-center w-28">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {habits.map((h, idx) => (
                  <tr key={h.id}>
                    <td className="px-3 py-2 text-center font-bold text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-2">
                      <select
                        value={h.kategoriId}
                        onChange={(e) => onUpdateHabit(h.id, { kategoriId: e.target.value })}
                        className="w-full min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs text-slate-900 dark:text-white"
                      >
                        {settings.kategori.map((cat, cIdx) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.emoji} {cat.nama.trim() || `(Slot ${cIdx + 1})`}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        maxLength={MAX_HABIT_NAME_LENGTH}
                        value={h.nama}
                        onChange={(e) => onUpdateHabit(h.id, { nama: e.target.value })}
                        className="w-full min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs font-semibold text-slate-900 dark:text-white"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min={0}
                        max={31}
                        value={h.targetPerBulan}
                        onChange={(e) =>
                          onUpdateHabit(h.id, {
                            targetPerBulan: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs text-center font-bold text-slate-900 dark:text-white"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        maxLength={120}
                        value={h.catatan || ''}
                        onChange={(e) => onUpdateHabit(h.id, { catatan: e.target.value })}
                        className="w-full min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs text-slate-700 dark:text-slate-300"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => onMoveHabit(h.id, 'up')}
                          disabled={idx === 0}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
                          aria-label="Geser ke atas"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveHabit(h.id, 'down')}
                          disabled={idx === habits.length - 1}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
                          aria-label="Geser ke bawah"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(h)}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60"
                          aria-label="Hapus kebiasaan"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus kebiasaan ini?"
        message={`Kebiasaan "${deleteTarget?.nama}" akan dihapus dari seluruh bulan. Kamu masih bisa menekan Urungkan setelah menghapus.`}
        confirmLabel="Ya, Hapus"
        onConfirm={() => {
          if (deleteTarget) onDeleteHabit(deleteTarget.id);
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteCatTarget)}
        title="Hapus kategori ini?"
        message={`Kategori "${deleteCatTarget?.nama || 'tanpa nama'}" akan dihapus. Kebiasaan yang ada di dalamnya akan otomatis dipindahkan ke kategori pertama yang tersisa. Kamu juga bisa menekan Urungkan.`}
        confirmLabel="Ya, Hapus"
        onConfirm={() => {
          if (deleteCatTarget) onDeleteCategory(deleteCatTarget.id);
        }}
        onCancel={() => setDeleteCatTarget(null)}
      />
    </div>
  );
}
