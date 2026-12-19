import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Check,
  X,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { ID } from '../i18n/id.js';
import {
  dateToKey,
  formatFullDateIndo,
  getEffectiveHabits,
  getGreeting,
  getHabitStreak,
  parseDateKey,
  shiftDateKey,
} from '../utils/calc.js';

const CONFETTI_COLORS = ['#0d9488', '#10b981', '#7c3aed', '#f59e0b', '#0ea5e9', '#f43f5e'];

function getMotivationMessage(activeCount, doneCount) {
  if (activeCount === 0) return ID.motivation.empty;
  if (doneCount === 0) return ID.motivation.zero;
  const pct = (doneCount / activeCount) * 100;
  if (pct >= 100) return ID.motivation.done;
  if (pct >= 75) return ID.motivation.almost;
  if (pct >= 40) return ID.motivation.half;
  return ID.motivation.early;
}

export function HariIni({
  state,
  selectedDateKey,
  onSelectDateKey,
  onCycleCheck,
  onGoToSettings,
  coachmarkStep,
}) {
  const { settings, habits, checks, monthOverrides } = state;
  const [showDatePicker, setShowDatePicker] = useState(false);

  const selectedDateObj = useMemo(() => parseDateKey(selectedDateKey), [selectedDateKey]);
  const todayKey = dateToKey(new Date());
  const isToday = selectedDateKey === todayKey;

  const activeHabits = useMemo(
    () =>
      getEffectiveHabits(
        habits,
        monthOverrides,
        selectedDateObj.getFullYear(),
        selectedDateObj.getMonth(),
      ),
    [habits, monthOverrides, selectedDateObj],
  );

  const dayChecks = checks[selectedDateKey] || {};
  const doneCount = useMemo(
    () => activeHabits.filter((h) => dayChecks[h.id] === 'done').length,
    [activeHabits, dayChecks],
  );
  const totalCount = activeHabits.length;
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const isAllDone = totalCount > 0 && doneCount === totalCount;

  // Kelompokkan per kategori aktif
  const grouped = useMemo(() => {
    const map = new Map();
    const categories = settings.kategori || [];
    categories.forEach((cat) => {
      map.set(cat.id, { cat, items: [] });
    });

    activeHabits.forEach((h) => {
      if (!map.has(h.kategoriId)) {
        map.set(h.kategoriId, {
          cat: { id: h.kategoriId, nama: 'Lainnya', emoji: '✨', warna: '#0d9488' },
          items: [],
        });
      }
      map.get(h.kategoriId).items.push(h);
    });

    return Array.from(map.values()).filter((g) => g.items.length > 0);
  }, [activeHabits, settings.kategori]);

  // Cincin progres SVG
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const symbolDone = settings.simbolSelesai || '✓';
  const symbolMissed = settings.simbolTerlewat || '✕';

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 19) % 88)}%`,
        delay: `${(i % 6) * 0.08}s`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      })),
    [],
  );

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* Header Sapaan & Tanggal */}
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-sm font-semibold text-teal-600 dark:text-teal-400">
            {getGreeting()}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-0.5">
            {formatFullDateIndo(selectedDateKey)}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {ID.hariIni.subtitle}
          </p>
        </div>

        {/* Kontrol Navigasi Tanggal */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center surface-soft p-1 gap-1">
            <button
              type="button"
              onClick={() => onSelectDateKey(shiftDateKey(selectedDateKey, -1))}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Hari sebelumnya"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setShowDatePicker((v) => !v)}
              className="min-h-[44px] px-3 inline-flex items-center gap-2 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <CalendarDays className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              <span>{isToday ? ID.common.hariIni : selectedDateKey}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectDateKey(shiftDateKey(selectedDateKey, 1))}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Hari berikutnya"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {!isToday && (
            <button
              type="button"
              onClick={() => onSelectDateKey(todayKey)}
              className="min-h-[44px] px-4 rounded-xl text-sm font-semibold bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 transition"
            >
              Kembali ke Hari Ini
            </button>
          )}
        </div>

        {showDatePicker && (
          <div className="surface-soft p-3 max-w-xs">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Pilih tanggal lain
            </label>
            <input
              type="date"
              value={selectedDateKey}
              onChange={(e) => {
                if (e.target.value) {
                  onSelectDateKey(e.target.value);
                  setShowDatePicker(false);
                }
              }}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        )}
      </div>

      {/* Kartu Cincin Progres Besar + Motivasi + Confetti CSS */}
      <section className="surface-card p-6 relative overflow-hidden">
        {isAllDone && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            {confettiPieces.map((p) => (
              <span
                key={p.id}
                className="confetti-piece"
                style={{
                  left: p.left,
                  backgroundColor: p.color,
                  animationDelay: p.delay,
                }}
              />
            ))}
          </div>
        )}

        <div className="relative flex flex-col sm:flex-row items-center gap-6">
          {/* Progress Ring */}
          <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 132 132">
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                className="text-slate-200 dark:text-slate-800"
              />
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke={isAllDone ? '#10b981' : 'url(#ringGrad)'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-500 ease-out"
              />
              <defs>
                <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0d9488" />
                  <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {doneCount}/{totalCount}
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                selesai • {pct}%
              </span>
            </div>
          </div>

          <div className="text-center sm:text-left flex-1 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 text-xs font-semibold border border-teal-200/70 dark:border-teal-800/70">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Semangat Hari Ini</span>
            </div>
            <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
              {getMotivationMessage(totalCount, doneCount)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {ID.hariIni.legend}
            </p>
          </div>
        </div>
      </section>

      {/* Daftar Kebiasaan per Kategori */}
      {totalCount === 0 ? (
        <div className="surface-card p-10 text-center space-y-4">
          <div className="text-4xl">🌱</div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {ID.hariIni.emptyTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {ID.hariIni.emptyDesc}
          </p>
          <button
            type="button"
            onClick={onGoToSettings}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm transition"
          >
            <span>{ID.hariIni.goSettings}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(({ cat, items }, groupIdx) => {
            const catDone = items.filter((h) => dayChecks[h.id] === 'done').length;
            const accentColor = cat.warna || '#0d9488';

            return (
              <section key={cat.id} className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-8 w-8 rounded-xl flex items-center justify-center text-base shrink-0"
                      style={{ backgroundColor: `${accentColor}22` }}
                    >
                      {cat.emoji || '✨'}
                    </span>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white truncate">
                      {cat.nama || 'Kategori'}
                    </h2>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                    {catDone}/{items.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {items.map((habit, itemIdx) => {
                    const status = dayChecks[habit.id]; // 'done' | 'missed' | undefined
                    const streak = getHabitStreak(habit.id, checks, selectedDateKey);
                    const isCoachTarget =
                      coachmarkStep === 0 && groupIdx === 0 && itemIdx === 0;

                    let cardStyle =
                      'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700';
                    let badgeStyle =
                      'border-2 border-slate-300 dark:border-slate-600 text-transparent bg-slate-50 dark:bg-slate-800';

                    if (status === 'done') {
                      cardStyle =
                        'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700/80';
                      badgeStyle = 'bg-emerald-500 border-emerald-500 text-white animate-pop-check';
                    } else if (status === 'missed') {
                      cardStyle =
                        'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/70';
                      badgeStyle = 'bg-rose-200 dark:bg-rose-900/70 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-200';
                    }

                    return (
                      <button
                        key={habit.id}
                        type="button"
                        onClick={() => onCycleCheck(selectedDateKey, habit.id)}
                        className={`w-full min-h-[68px] text-left rounded-2xl border p-4 flex items-center gap-3.5 shadow-sm transition-all active:scale-[0.99] cursor-pointer ${cardStyle} ${
                          isCoachTarget ? 'coachmark-ring' : ''
                        }`}
                        aria-label={`${habit.nama}, status: ${
                          status === 'done'
                            ? 'Selesai'
                            : status === 'missed'
                              ? 'Terlewat'
                              : 'Belum dicentang'
                        }. Ketuk untuk mengubah.`}
                      >
                        {/* Lingkaran Status */}
                        <span
                          className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 text-lg font-extrabold transition-colors ${badgeStyle}`}
                        >
                          {status === 'done' ? (
                            symbolDone === '✓' ? (
                              <Check className="h-6 w-6 stroke-[3]" />
                            ) : (
                              symbolDone
                            )
                          ) : status === 'missed' ? (
                            symbolMissed === '✕' ? (
                              <X className="h-5 w-5 stroke-[2.5]" />
                            ) : (
                              symbolMissed
                            )
                          ) : null}
                        </span>

                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-[15px] font-bold leading-snug ${
                              status === 'done'
                                ? 'text-emerald-950 dark:text-emerald-100'
                                : status === 'missed'
                                  ? 'text-rose-900 dark:text-rose-200'
                                  : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {habit.nama}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                            {habit.catatan && (
                              <span className="text-slate-500 dark:text-slate-400">
                                {habit.catatan}
                              </span>
                            )}
                            {streak > 0 && (
                              <span className="inline-flex items-center font-bold text-amber-600 dark:text-amber-400">
                                {ID.hariIni.streakLabel(streak)}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
