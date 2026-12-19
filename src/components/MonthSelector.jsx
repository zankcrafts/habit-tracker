import React from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { MONTH_NAMES } from '../data/seed.js';

export function MonthSelector({ selectedMonth, onChange, year }) {
  const prevMonth = () => onChange((selectedMonth + 11) % 12);
  const nextMonth = () => onChange((selectedMonth + 1) % 12);

  return (
    <div className="inline-flex items-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft p-1 gap-1">
      <button
        type="button"
        onClick={prevMonth}
        className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition"
        aria-label="Bulan sebelumnya"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <div className="relative flex items-center gap-1.5 px-2">
        <CalendarDays className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <select
          value={selectedMonth}
          onChange={(e) => onChange(Number(e.target.value))}
          className="bg-transparent text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none cursor-pointer pr-1"
          aria-label="Pilih bulan"
        >
          {MONTH_NAMES.map((name, idx) => (
            <option
              key={name}
              value={idx}
              className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
            >
              {name} {year}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={nextMonth}
        className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition"
        aria-label="Bulan berikutnya"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
