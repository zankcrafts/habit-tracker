import React, { useMemo } from 'react';
import { Star, Flag, NotebookPen } from 'lucide-react';
import { GOAL_STATUSES, MONTH_NAMES } from '../data/seed.js';
import { calculateYearStats, formatPercent, getMonthKey } from '../utils/calc.js';
import { StatusBadge } from './StatusBadge.jsx';

export function RefleksiTarget({ state, onUpdateGoal, onUpdateReflection }) {
  const { settings, habits, checks, monthOverrides, goals, reflections } = state;
  const year = settings.tahun;

  const yearStats = useMemo(
    () =>
      calculateYearStats({
        year,
        habits,
        checks,
        monthOverrides,
        settings,
      }),
    [year, habits, checks, monthOverrides, settings],
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Refleksi &amp; Target Besar {year}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Tetapkan 3 prioritas utama setahun ke depan dan lakukan evaluasi rutin di akhir setiap bulan.
        </p>
      </div>

      {/* 3 Target Besar Tahunan */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Flag className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              3 Target Besar Tahunan
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Fokus pada 3 pencapaian paling berdampak sepanjang tahun {year}.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {goals.map((goal, idx) => (
            <div
              key={goal.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-card p-5 space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Target #{idx + 1}
                </span>
                <StatusBadge status={goal.status || 'Belum Mulai'} size="xs" />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Target Utama
                </label>
                <input
                  type="text"
                  value={goal.target}
                  onChange={(e) => onUpdateGoal(goal.id, { target: e.target.value })}
                  placeholder="Apa hasil besar yang ingin dicapai?"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Alasan Pentingnya
                </label>
                <textarea
                  rows={2}
                  value={goal.alasan}
                  onChange={(e) => onUpdateGoal(goal.id, { alasan: e.target.value })}
                  placeholder="Mengapa target ini penting bagi Anda?"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Indikator Keberhasilan
                </label>
                <input
                  type="text"
                  value={goal.indikator}
                  onChange={(e) => onUpdateGoal(goal.id, { indikator: e.target.value })}
                  placeholder="Ukuran konkret tercapainya target"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Target Waktu
                  </label>
                  <input
                    type="text"
                    value={goal.targetWaktu}
                    onChange={(e) => onUpdateGoal(goal.id, { targetWaktu: e.target.value })}
                    placeholder="Mis. Des 2026"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Status
                  </label>
                  <select
                    value={goal.status || 'Belum Mulai'}
                    onChange={(e) => onUpdateGoal(goal.id, { status: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {GOAL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Evaluasi Bulanan Jan–Des */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <NotebookPen className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Evaluasi Bulanan (Jan–Des {year})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Skor bulanan dihitung otomatis (read-only) dari capaian tracker bulan terkait.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {MONTH_NAMES.map((name, idx) => {
            const monthKey = getMonthKey(year, idx);
            const ref = reflections[monthKey] || { wins: '', hambatan: '', rencana: '', rating: 0 };
            const stats = yearStats.months[idx];

            return (
              <div
                key={monthKey}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {name} {year}
                    </h3>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Skor Bulanan:{' '}
                        <strong className="text-emerald-600 dark:text-emerald-400">
                          {stats.monthPct !== null ? formatPercent(stats.monthPct, 2) : '—'}
                        </strong>
                      </span>
                      <StatusBadge status={stats.monthStatus} size="xs" />
                    </div>
                  </div>

                  {/* Rating Diri 1–5 */}
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
                      Rating Diri
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const active = (ref.rating || 0) >= star;
                        return (
                          <button
                            key={star}
                            type="button"
                            onClick={() =>
                              onUpdateReflection(year, idx, {
                                rating: ref.rating === star ? 0 : star,
                              })
                            }
                            className="p-0.5 transition hover:scale-110"
                            aria-label={`Beri rating ${star} bintang untuk ${name}`}
                          >
                            <Star
                              className={`h-4 w-4 ${
                                active
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-300 dark:text-slate-700'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                      Pencapaian Terbaik (Wins)
                    </label>
                    <textarea
                      rows={2}
                      value={ref.wins || ''}
                      onChange={(e) => onUpdateReflection(year, idx, { wins: e.target.value })}
                      placeholder="Apa keberhasilan paling membanggakan bulan ini?"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-amber-700 dark:text-amber-400 mb-1">
                      Hambatan / Pelajaran
                    </label>
                    <textarea
                      rows={2}
                      value={ref.hambatan || ''}
                      onChange={(e) => onUpdateReflection(year, idx, { hambatan: e.target.value })}
                      placeholder="Apa kendala terbesar dan pelajaran yang dipetik?"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-sky-700 dark:text-sky-400 mb-1">
                      Rencana Perbaikan Bulan Depan
                    </label>
                    <textarea
                      rows={2}
                      value={ref.rencana || ''}
                      onChange={(e) => onUpdateReflection(year, idx, { rencana: e.target.value })}
                      placeholder="Langkah konkret apa yang akan diperbaiki bulan depan?"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
