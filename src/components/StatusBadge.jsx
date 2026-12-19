import React from 'react';

const STATUS_STYLES = {
  'Sangat Baik':
    'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
  'Cukup Baik':
    'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
  'Perlu Ditingkatkan':
    'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
  'Belum Mulai':
    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  'Rata-rata Aktif':
    'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70',
  'Total Bulanan':
    'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/70',
  Tercapai:
    'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
  Berjalan:
    'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
};

export function StatusBadge({ status, size = 'sm', className = '' }) {
  if (!status || status === '-') {
    return <span className="text-slate-400 dark:text-slate-500 text-xs font-medium">-</span>;
  }

  const style = STATUS_STYLES[status] || STATUS_STYLES['Belum Mulai'];
  const sizeClass =
    size === 'xs'
      ? 'px-2 py-0.5 text-[11px] leading-tight'
      : 'px-2.5 py-1 text-xs leading-tight';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border font-semibold whitespace-nowrap ${style} ${sizeClass} ${className}`}
    >
      {status}
    </span>
  );
}
