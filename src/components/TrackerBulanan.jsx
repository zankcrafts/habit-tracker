import React, { useMemo, useRef, useState } from 'react';
import {
  Trash2,
  Pencil,
  RotateCcw,
  X,
  CalendarCheck2,
  Info,
} from 'lucide-react';
import { MAX_HABIT_NAME_LENGTH, MONTH_NAMES } from '../data/seed.js';
import {
  calculateMonthStats,
  formatPercent,
  getDateKey,
} from '../utils/calc.js';
import { MonthSelector } from './MonthSelector.jsx';
import { StatusBadge } from './StatusBadge.jsx';
import { ConfirmDialog } from './ConfirmDialog.jsx';

function getHeatmapClass(pct, hasActiveHabits) {
  if (!hasActiveHabits) return 'bg-slate-50 text-slate-400 dark:bg-slate-900 dark:text-slate-600';
  if (pct <= 0) return 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300';
  if (pct < 35) return 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-200';
  if (pct < 60) return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200';
  if (pct < 80) return 'bg-lime-100 text-lime-800 dark:bg-lime-950/60 dark:text-lime-200';
  if (pct < 100) return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200';
  return 'bg-emerald-200 text-emerald-950 font-bold dark:bg-emerald-900/80 dark:text-emerald-100';
}

export function TrackerBulanan({
  state,
  selectedMonth,
  onSelectMonth,
  onCycleCheck,
  onSetCheck,
  onClearMonth,
  onSetOverride,
  onClearOverride,
}) {
  const { settings, habits, checks, monthOverrides } = state;
  const year = settings.tahun;
  const symbolDone = settings.simbolSelesai || '✓';
  const symbolMissed = settings.simbolTerlewat || '✕';

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [editNama, setEditNama] = useState('');
  const [editTarget, setEditTarget] = useState('');
  const [popover, setPopover] = useState(null); // { day, habitId, habitName, current, x, y }
  const longPressTimer = useRef(null);
  const longPressTriggered = useRef(false);

  const monthStats = useMemo(
    () =>
      calculateMonthStats({
        year,
        monthIndex: selectedMonth,
        habits,
        checks,
        monthOverrides,
        settings,
      }),
    [year, selectedMonth, habits, checks, monthOverrides, settings],
  );

  const categoryMap = useMemo(() => {
    const map = {};
    (settings.kategori || []).forEach((k) => {
      map[k.id] = k.nama || '(Slot Kosong)';
    });
    return map;
  }, [settings.kategori]);

  const today = new Date();
  const todayKey = getDateKey(today.getFullYear(), today.getMonth(), today.getDate());

  const openEditModal = (habitStat) => {
    setEditingHabit(habitStat);
    setEditNama(habitStat.nama);
    setEditTarget(String(habitStat.target));
  };

  const handleSaveOverride = (e) => {
    e.preventDefault();
    if (!editingHabit) return;
    const trimmed = editNama.trim();
    if (!trimmed) return;
    onSetOverride(year, selectedMonth, editingHabit.id, {
      nama: trimmed.slice(0, MAX_HABIT_NAME_LENGTH),
      targetPerBulan: Math.max(0, Number(editTarget) || 0),
    });
    setEditingHabit(null);
  };

  const startLongPress = (e, day, habitStat, current) => {
    longPressTriggered.current = false;
    const rect = e.currentTarget.getBoundingClientRect();
    longPressTimer.current = setTimeout(() => {
      longPressTriggered.current = true;
      setPopover({
        day,
        habitId: habitStat.id,
        habitName: habitStat.nama,
        current,
        x: Math.min(window.innerWidth - 180, Math.max(12, rect.left + rect.width / 2 - 80)),
        y: Math.min(window.innerHeight - 130, Math.max(12, rect.bottom + 6)),
      });
    }, 450);
  };

  const cancelLongPress = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const handleCellClick = (day, habitId) => {
    if (longPressTriggered.current) {
      longPressTriggered.current = false;
      return;
    }
    onCycleCheck(year, selectedMonth, day, habitId);
  };

  const handleContextMenu = (e, day, habitStat, current) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    setPopover({
      day,
      habitId: habitStat.id,
      habitName: habitStat.nama,
      current,
      x: Math.min(window.innerWidth - 180, Math.max(12, rect.left + rect.width / 2 - 80)),
      y: Math.min(window.innerHeight - 130, Math.max(12, rect.bottom + 6)),
    });
  };

  const hasAnyMonthData = monthStats.totalDone > 0 || monthStats.dailyStats.some((d) => d.missed > 0);
  const weekBgColors = [
    'bg-sky-50 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300',
    'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
    'bg-violet-50 text-violet-800 dark:bg-violet-950/50 dark:text-violet-300',
    'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
    'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300',
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            HABIT TRACKER — {MONTH_NAMES[selectedMonth].toUpperCase()} {year}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Klik sel untuk berganti status: kosong →{' '}
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">{symbolDone}</span>{' '}
            →{' '}
            <span className="font-semibold text-rose-500 dark:text-rose-400">{symbolMissed}</span>{' '}
            → kosong. Tekan lama / klik kanan untuk popover cepat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <MonthSelector
            selectedMonth={selectedMonth}
            onChange={onSelectMonth}
            year={year}
          />
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            disabled={!hasAnyMonthData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-rose-200 dark:border-rose-900/70 text-rose-600 dark:text-rose-400 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/50 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-soft"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Hapus data bulan ini</span>
          </button>
        </div>
      </div>

      {/* Ringkasan Cepat */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-soft">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Selesai</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {monthStats.totalDone}
            <span className="text-sm font-medium text-slate-400 dark:text-slate-500">
              {' '}
              / {monthStats.totalTarget}
            </span>
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-soft">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Capaian Bulanan</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {formatPercent(monthStats.monthPct, 2)}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-soft">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Kebiasaan Aktif</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {monthStats.activeHabitCount}
            <span className="text-sm font-medium text-slate-400 dark:text-slate-500">
              {' '}
              • {monthStats.daysInMonth} hari
            </span>
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-soft flex flex-col justify-between">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Status Bulan</p>
          <div className="mt-1.5">
            <StatusBadge status={monthStats.monthStatus} />
          </div>
        </div>
      </div>

      {/* Empty State */}
      {monthStats.activeHabitCount === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center shadow-soft">
          <CalendarCheck2 className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Belum ada kebiasaan aktif
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Tambahkan kebiasaan di halaman Pengaturan untuk mulai mencatat progres harian Anda di bulan{' '}
            {MONTH_NAMES[selectedMonth]} {year}.
          </p>
        </div>
      ) : (
        /* Grid Tracker Bulanan */
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-card overflow-hidden">
          <div className="overflow-x-auto tracker-scroll">
            <table className="w-full border-collapse text-xs">
              <thead>
                {/* Baris 1: Grup Minggu 1–5 */}
                <tr>
                  <th
                    rowSpan={3}
                    className="hidden md:table-cell sticky left-0 z-20 w-10 min-w-[40px] bg-slate-100 dark:bg-slate-800 border-b border-r border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-center px-1"
                  >
                    No
                  </th>
                  <th
                    rowSpan={3}
                    className="hidden xl:table-cell sticky left-10 z-20 w-36 min-w-[144px] bg-slate-100 dark:bg-slate-800 border-b border-r border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-left px-2.5"
                  >
                    Kategori
                  </th>
                  <th
                    rowSpan={3}
                    className="sticky left-0 md:left-10 xl:left-[184px] z-20 w-[180px] sm:w-[230px] min-w-[180px] sm:min-w-[230px] bg-slate-100 dark:bg-slate-800 border-b border-r border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-left px-3 sticky-shadow-right"
                  >
                    Kebiasaan
                  </th>
                  <th
                    rowSpan={3}
                    className="bg-slate-100 dark:bg-slate-800 border-b border-r border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-center px-2 w-16 min-w-[60px]"
                  >
                    Target / Bln
                  </th>

                  {monthStats.weekBlocks.map((block, bIdx) => {
                    if (block.days.length === 0) return null;
                    return (
                      <th
                        key={block.week}
                        colSpan={block.days.length}
                        className={`border-b border-r border-slate-200 dark:border-slate-700 py-1.5 text-[11px] font-bold text-center tracking-wide uppercase ${
                          weekBgColors[bIdx % weekBgColors.length]
                        }`}
                      >
                        {block.label} ({block.rangeLabel})
                      </th>
                    );
                  })}

                  <th
                    rowSpan={3}
                    className="bg-slate-100 dark:bg-slate-800 border-b border-l border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-center px-2 min-w-[64px]"
                  >
                    Selesai
                  </th>
                  <th
                    rowSpan={3}
                    className="bg-slate-100 dark:bg-slate-800 border-b border-l border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-center px-2 min-w-[116px]"
                  >
                    % Target
                  </th>
                  <th
                    rowSpan={3}
                    className="bg-slate-100 dark:bg-slate-800 border-b border-l border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-center px-2 min-w-[130px]"
                  >
                    Status
                  </th>
                </tr>

                {/* Baris 2: Nama Hari Singkat */}
                <tr>
                  {monthStats.dailyStats.map((ds) => {
                    const isToday = ds.dateKey === todayKey;
                    return (
                      <th
                        key={`name-${ds.day}`}
                        className={`w-8 min-w-[32px] py-1 text-[10px] font-semibold border-b border-r border-slate-200 dark:border-slate-700 text-center ${
                          isToday
                            ? 'bg-emerald-500 text-white'
                            : ds.isWeekend
                              ? 'bg-amber-50/90 text-amber-800 dark:bg-amber-950/35 dark:text-amber-300'
                              : 'bg-slate-50 text-slate-500 dark:bg-slate-800/70 dark:text-slate-400'
                        }`}
                      >
                        {ds.dayName}
                      </th>
                    );
                  })}
                </tr>

                {/* Baris 3: Angka Tanggal */}
                <tr>
                  {monthStats.dailyStats.map((ds) => {
                    const isToday = ds.dateKey === todayKey;
                    return (
                      <th
                        key={`num-${ds.day}`}
                        className={`w-8 min-w-[32px] py-1 text-[11px] font-bold border-b border-r border-slate-200 dark:border-slate-700 text-center ${
                          isToday
                            ? 'bg-emerald-600 text-white'
                            : ds.isWeekend
                              ? 'bg-amber-100/70 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200'
                              : 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-200'
                        }`}
                        title={isToday ? 'Hari ini' : undefined}
                      >
                        {ds.day}
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody>
                {monthStats.habitStats.map((h, idx) => {
                  const pctBarWidth = h.pct !== null ? Math.min(100, Math.max(0, h.pct)) : 0;
                  const barColor =
                    h.pct === null || h.done === 0
                      ? 'bg-slate-300 dark:bg-slate-700'
                      : h.pct >= Number(settings.batasSangatBaik ?? 80)
                        ? 'bg-emerald-500'
                        : h.pct >= Number(settings.batasCukupBaik ?? 50)
                          ? 'bg-amber-400'
                          : 'bg-rose-400';

                  return (
                    <tr
                      key={h.id}
                      className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="hidden md:table-cell sticky left-0 z-10 bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-800/90 border-b border-r border-slate-200 dark:border-slate-800 text-center font-medium text-slate-500 dark:text-slate-400 px-1">
                        {idx + 1}
                      </td>
                      <td className="hidden xl:table-cell sticky left-10 z-10 bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-800/90 border-b border-r border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 px-2.5 truncate max-w-[144px]">
                        {categoryMap[h.kategoriId] || '(Slot Kosong)'}
                      </td>
                      <td className="sticky left-0 md:left-10 xl:left-[184px] z-10 bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-800/90 border-b border-r border-slate-200 dark:border-slate-800 px-2.5 py-2 sticky-shadow-right">
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 dark:text-slate-100 truncate max-w-[138px] sm:max-w-[175px]" title={h.nama}>
                              {h.nama}
                            </p>
                            {h.isOverridden && (
                              <span className="inline-block text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                                Kustom bulan ini
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => openEditModal(h)}
                            className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:text-indigo-300 dark:hover:bg-indigo-950/60 transition shrink-0"
                            title="Ubah nama/target khusus bulan ini"
                            aria-label={`Ubah ${h.nama} khusus bulan ini`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="border-b border-r border-slate-200 dark:border-slate-800 text-center font-semibold text-slate-700 dark:text-slate-300 px-2">
                        {h.target}
                      </td>

                      {/* Sel Harian */}
                      {monthStats.dailyStats.map((ds) => {
                        const val = checks?.[ds.dateKey]?.[h.id];
                        const isToday = ds.dateKey === todayKey;
                        let cellClass = ds.isWeekend
                          ? 'bg-amber-50/45 dark:bg-amber-950/20 hover:bg-amber-100/70 dark:hover:bg-amber-900/30'
                          : 'bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800';
                        let content = '';

                        if (val === 'done') {
                          cellClass =
                            'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/60 dark:text-emerald-300 dark:hover:bg-emerald-900/80 font-bold';
                          content = symbolDone;
                        } else if (val === 'missed') {
                          cellClass =
                            'bg-rose-50 text-rose-500 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950/70 font-semibold';
                          content = symbolMissed;
                        }

                        return (
                          <td
                            key={`${h.id}-${ds.day}`}
                            className={`p-0 border-b border-r border-slate-200 dark:border-slate-800 text-center ${
                              isToday ? 'ring-2 ring-inset ring-emerald-500/60' : ''
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleCellClick(ds.day, h.id)}
                              onContextMenu={(e) => handleContextMenu(e, ds.day, h, val)}
                              onPointerDown={(e) => startLongPress(e, ds.day, h, val)}
                              onPointerUp={cancelLongPress}
                              onPointerLeave={cancelLongPress}
                              onPointerCancel={cancelLongPress}
                              className={`w-8 h-9 flex items-center justify-center text-sm select-none transition-colors cursor-pointer ${cellClass}`}
                              aria-label={`${h.nama} tanggal ${ds.day}: ${
                                val === 'done'
                                  ? 'Selesai'
                                  : val === 'missed'
                                    ? 'Terlewat'
                                    : 'Kosong'
                              }`}
                            >
                              {content}
                            </button>
                          </td>
                        );
                      })}

                      {/* Kolom Kanan: Selesai, % Target (data bar), Status */}
                      <td className="border-b border-l border-slate-200 dark:border-slate-800 text-center font-bold text-slate-900 dark:text-white px-2">
                        {h.done}
                      </td>
                      <td className="border-b border-l border-slate-200 dark:border-slate-800 px-2 py-1.5">
                        <div className="relative h-6 rounded-md bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center">
                          <div
                            className={`absolute inset-y-0 left-0 ${barColor} opacity-35 dark:opacity-50 transition-all duration-300`}
                            style={{ width: `${pctBarWidth}%` }}
                          />
                          <span className="relative text-[11px] font-bold text-slate-900 dark:text-white">
                            {h.target > 0 ? formatPercent(h.pct, 1) : '—'}
                          </span>
                        </div>
                      </td>
                      <td className="border-b border-l border-slate-200 dark:border-slate-800 px-2 text-center">
                        <StatusBadge status={h.status} size="xs" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              {/* Baris Ringkasan Harian & Total Bulanan */}
              <tfoot>
                {/* Total Selesai / Hari */}
                <tr className="bg-slate-50 dark:bg-slate-800/60 font-semibold">
                  <td
                    colSpan={2}
                    className="hidden xl:table-cell sticky left-0 z-10 bg-slate-50 dark:bg-slate-800 border-b border-r border-slate-200 dark:border-slate-700"
                  />
                  <td className="hidden md:table-cell xl:hidden sticky left-0 z-10 bg-slate-50 dark:bg-slate-800 border-b border-r border-slate-200 dark:border-slate-700" />
                  <td className="sticky left-0 md:left-10 xl:left-[184px] z-10 bg-slate-50 dark:bg-slate-800 border-b border-r border-slate-200 dark:border-slate-700 px-3 py-2 text-slate-700 dark:text-slate-200 font-bold sticky-shadow-right">
                    Total Selesai / Hari
                  </td>
                  <td className="border-b border-r border-slate-200 dark:border-slate-700 text-center font-bold text-slate-900 dark:text-white px-2">
                    {monthStats.totalTarget}
                  </td>
                  {monthStats.dailyStats.map((ds) => (
                    <td
                      key={`sum-${ds.day}`}
                      className="border-b border-r border-slate-200 dark:border-slate-700 text-center py-2 font-bold text-slate-800 dark:text-slate-100"
                    >
                      {ds.done}
                    </td>
                  ))}
                  <td className="border-b border-l border-slate-200 dark:border-slate-700 text-center font-extrabold text-emerald-700 dark:text-emerald-300 px-2">
                    {monthStats.totalDone}
                  </td>
                  <td className="border-b border-l border-slate-200 dark:border-slate-700 text-center font-extrabold text-slate-900 dark:text-white px-2">
                    {formatPercent(monthStats.monthPct, 2)}
                  </td>
                  <td className="border-b border-l border-slate-200 dark:border-slate-700 text-center px-2">
                    <StatusBadge status="Total Bulanan" size="xs" />
                  </td>
                </tr>

                {/* Kebiasaan Aktif */}
                <tr className="bg-slate-50/70 dark:bg-slate-800/40">
                  <td
                    colSpan={2}
                    className="hidden xl:table-cell sticky left-0 z-10 bg-slate-50 dark:bg-slate-800/90 border-b border-r border-slate-200 dark:border-slate-700"
                  />
                  <td className="hidden md:table-cell xl:hidden sticky left-0 z-10 bg-slate-50 dark:bg-slate-800/90 border-b border-r border-slate-200 dark:border-slate-700" />
                  <td className="sticky left-0 md:left-10 xl:left-[184px] z-10 bg-slate-50 dark:bg-slate-800/90 border-b border-r border-slate-200 dark:border-slate-700 px-3 py-1.5 text-slate-600 dark:text-slate-300 font-semibold sticky-shadow-right">
                    Kebiasaan Aktif
                  </td>
                  <td className="border-b border-r border-slate-200 dark:border-slate-700 text-center text-slate-500 dark:text-slate-400">
                    —
                  </td>
                  {monthStats.dailyStats.map((ds) => (
                    <td
                      key={`act-${ds.day}`}
                      className="border-b border-r border-slate-200 dark:border-slate-700 text-center py-1.5 text-slate-600 dark:text-slate-300"
                    >
                      {ds.activeHabitCount}
                    </td>
                  ))}
                  <td colSpan={3} className="border-b border-l border-slate-200 dark:border-slate-700 px-3 text-slate-500 dark:text-slate-400 text-[11px]">
                    Status bulan: <StatusBadge status={monthStats.monthStatus} size="xs" className="ml-1" />
                  </td>
                </tr>

                {/* % Capaian Harian (Heatmap) */}
                <tr>
                  <td
                    colSpan={2}
                    className="hidden xl:table-cell sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700"
                  />
                  <td className="hidden md:table-cell xl:hidden sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700" />
                  <td className="sticky left-0 md:left-10 xl:left-[184px] z-10 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700 px-3 py-2 text-slate-700 dark:text-slate-200 font-bold sticky-shadow-right">
                    % Capaian Harian
                  </td>
                  <td className="border-r border-slate-200 dark:border-slate-700 text-center text-slate-400">
                    —
                  </td>
                  {monthStats.dailyStats.map((ds) => (
                    <td
                      key={`pct-${ds.day}`}
                      className={`border-r border-slate-200 dark:border-slate-700 text-center py-2 text-[10px] font-semibold ${getHeatmapClass(
                        ds.pct,
                        ds.activeHabitCount > 0,
                      )}`}
                      title={`Tanggal ${ds.day}: ${ds.done}/${ds.activeHabitCount} (${formatPercent(ds.pct, 0)})`}
                    >
                      {ds.activeHabitCount > 0 ? `${Math.round(ds.pct)}%` : '-'}
                    </td>
                  ))}
                  <td colSpan={3} className="border-l border-slate-200 dark:border-slate-700 px-3 text-[11px] text-slate-500 dark:text-slate-400">
                    Rekor: <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatPercent(monthStats.bestDailyPct, 0)}</span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-50/70 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-slate-400" />
              <span>Geser horizontal pada layar kecil untuk melihat semua tanggal. Hari di masa depan tetap dapat diisi.</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="inline-block w-3 h-3 rounded bg-emerald-200 dark:bg-emerald-900" /> Selesai ({symbolDone})
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block w-3 h-3 rounded bg-rose-100 dark:bg-rose-950" /> Terlewat ({symbolMissed})
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block w-3 h-3 rounded bg-amber-100 dark:bg-amber-950" /> Akhir pekan
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Popover klik-tahan / klik kanan */}
      {popover && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setPopover(null)}
          onContextMenu={(e) => {
            e.preventDefault();
            setPopover(null);
          }}
        >
          <div
            className="fixed z-50 w-44 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-2"
            style={{ left: popover.x, top: popover.y }}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="px-2 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate border-b border-slate-100 dark:border-slate-800 mb-1">
              Tgl {popover.day} • {popover.habitName}
            </p>
            <button
              type="button"
              onClick={() => {
                onSetCheck(year, selectedMonth, popover.day, popover.habitId, 'done');
                setPopover(null);
              }}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60"
            >
              <span>Selesai</span>
              <span>{symbolDone}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSetCheck(year, selectedMonth, popover.day, popover.habitId, 'missed');
                setPopover(null);
              }}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/60"
            >
              <span>Terlewat</span>
              <span>{symbolMissed}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSetCheck(year, selectedMonth, popover.day, popover.habitId, undefined);
                setPopover(null);
              }}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span>Kosongkan</span>
              <span>—</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal Kustomisasi Khusus Satu Bulan (monthOverrides) */}
      {editingHabit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          onClick={() => setEditingHabit(null)}
        >
          <form
            onSubmit={handleSaveOverride}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Kustomisasi Khusus {MONTH_NAMES[selectedMonth]} {year}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Perubahan ini hanya berlaku di bulan {MONTH_NAMES[selectedMonth]}. Bulan lain tetap mengikuti master kebiasaan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingHabit(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Kebiasaan (maks. {MAX_HABIT_NAME_LENGTH} karakter)
                </label>
                <input
                  type="text"
                  maxLength={MAX_HABIT_NAME_LENGTH}
                  value={editNama}
                  onChange={(e) => setEditNama(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Master: {editingHabit.masterNama}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target per Bulan (≥ 0)
                </label>
                <input
                  type="number"
                  min={0}
                  max={31}
                  value={editTarget}
                  onChange={(e) => setEditTarget(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Master: {editingHabit.masterTargetPerBulan} hari/bulan
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              {editingHabit.isOverridden ? (
                <button
                  type="button"
                  onClick={() => {
                    onClearOverride(year, selectedMonth, editingHabit.id);
                    setEditingHabit(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Ikut Master</span>
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingHabit(null)}
                  className="px-4 py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                >
                  Simpan
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Dialog Konfirmasi Hapus Data Bulan Ini */}
      <ConfirmDialog
        open={confirmClearOpen}
        title={`Hapus semua data ${MONTH_NAMES[selectedMonth]} ${year}?`}
        message="Seluruh tanda selesai (✓) dan terlewat (✕) pada bulan ini akan dikosongkan. Kustomisasi dan bulan lain tidak terpengaruh."
        confirmLabel="Ya, Hapus Bulan Ini"
        onConfirm={() => onClearMonth(year, selectedMonth)}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
