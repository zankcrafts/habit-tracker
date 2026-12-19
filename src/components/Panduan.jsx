import React from 'react';
import { X, HelpCircle, BookOpen } from 'lucide-react';
import { ID } from '../i18n/id.js';

export function HelpModal({ open, activeTab, onClose, onOpenFullGuide }) {
  if (!open) return null;
  const ctx = ID.helpContext[activeTab] || ID.helpContext['hari-ini'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 animate-fade-slide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-teal-100 dark:bg-teal-950/70 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
              <HelpCircle className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {ctx.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label={ID.common.tutup}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {ctx.text}
        </p>

        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <button
            type="button"
            onClick={() => {
              onOpenFullGuide();
              onClose();
            }}
            className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold transition"
          >
            <BookOpen className="h-4 w-4" />
            <span>{ID.common.lihatPanduan}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-5 rounded-2xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {ID.common.tutup}
          </button>
        </div>
      </div>
    </div>
  );
}

const GUIDE_ITEMS = [
  {
    emoji: '📅',
    title: 'Cara ganti bulan di Dashboard',
    body: 'Tekan tombol pemilih bulan di bagian atas Dashboard. Semua angka KPI, grafik mingguan, kategori, dan kebiasaan otomatis berubah mengikuti bulan itu. Kamu juga bisa langsung mengetuk baris bulan di tabel Rekap 12 Bulan.',
  },
  {
    emoji: '🧹',
    title: 'Cara menghapus data contoh',
    body: 'Buka menu Pengaturan, lalu tekan "Hapus Semua Data". Jika hanya ingin mengosongkan satu bulan saja, buka halaman Bulanan lalu tekan "Hapus data bulan ini".',
  },
  {
    emoji: '⚙️',
    title: 'Cara mengubah kebiasaan, kategori, tahun & simbol',
    body: 'Semua bisa diubah di halaman Pengaturan. Mengganti tahun aktif otomatis menyesuaikan jumlah hari setiap bulan (termasuk Februari tahun kabisat). Perubahan daftar kebiasaan otomatis berlaku ke seluruh bulan.',
  },
  {
    emoji: '✏️',
    title: 'Cara kustomisasi satu bulan saja',
    body: 'Buka halaman Bulanan, pilih bulan yang diinginkan, lalu ketuk ikon pensil di samping nama kebiasaan. Nama atau target baru hanya berlaku di bulan itu saja dan bisa dikembalikan ke daftar utama kapan pun.',
  },
  {
    emoji: '✨',
    title: 'Cara mengisi harian & evaluasi bulanan',
    body: 'Gunakan halaman Hari Ini setiap hari: cukup ketuk kartu kebiasaan sekali untuk menandai selesai. Di akhir bulan, buka tab Refleksi untuk mencatat pencapaian terbaik, hambatan, rencana bulan depan, dan memberi rating bintang 1–5.',
  },
  {
    emoji: '💾',
    title: 'Menjaga data tetap aman & mode offline',
    body: 'Setelah dibuka sekali, aplikasi bisa dipakai 100% tanpa internet. Semua data hanya tersimpan di HP ini, jadi biasakan menekan "Simpan Cadangan" di Pengaturan seminggu sekali.',
  },
];

export function Panduan({ onBack }) {
  return (
    <div className="space-y-6 max-w-3xl animate-fade-slide">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Panduan Singkat
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Petunjuk mudah memakai HabitKu setiap hari, bahkan tanpa internet.
          </p>
        </div>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            {ID.common.kembali}
          </button>
        )}
      </div>

      <div className="space-y-4">
        {GUIDE_ITEMS.map((item) => (
          <section key={item.title} className="surface-card p-5 flex items-start gap-4">
            <span className="h-11 w-11 rounded-2xl bg-teal-50 dark:bg-teal-950/60 flex items-center justify-center text-2xl shrink-0">
              {item.emoji}
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {item.title}
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.body}
              </p>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
