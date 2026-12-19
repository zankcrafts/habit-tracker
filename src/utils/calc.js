import {
  DAY_LONG_NAMES,
  DAY_SHORT_NAMES,
  MONTH_NAMES,
  MONTH_SHORT_NAMES,
} from '../data/seed.js';

export const STREAK_BADGES = [
  { days: 3, emoji: '🥉', title: '3 Hari', desc: 'Awal yang mantap!' },
  { days: 7, emoji: '🥈', title: '7 Hari', desc: 'Seminggu penuh konsisten' },
  { days: 14, emoji: '🥇', title: '14 Hari', desc: 'Dua minggu tak terhentikan' },
  { days: 30, emoji: '🏆', title: '30 Hari', desc: 'Sebulan penuh luar biasa!' },
];

export function getMonthKey(year, monthIndex) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

export function getDateKey(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function dateToKey(date) {
  return getDateKey(date.getFullYear(), date.getMonth(), date.getDate());
}

export function parseDateKey(dateKey) {
  const [y, m, d] = String(dateKey).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function shiftDateKey(dateKey, deltaDays) {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + deltaDays);
  return dateToKey(dt);
}

export function formatFullDateIndo(dateKey) {
  const dt = parseDateKey(dateKey);
  return `${DAY_LONG_NAMES[dt.getDay()]}, ${dt.getDate()} ${MONTH_NAMES[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function getGreeting(hour = new Date().getHours()) {
  if (hour >= 4 && hour < 11) return 'Selamat pagi!';
  if (hour >= 11 && hour < 15) return 'Selamat siang!';
  if (hour >= 15 && hour < 18) return 'Selamat sore!';
  return 'Selamat malam!';
}

export function getDaysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDayNameShort(year, monthIndex, day) {
  const dow = new Date(year, monthIndex, day).getDay();
  return DAY_SHORT_NAMES[dow];
}

export function isWeekendDay(year, monthIndex, day) {
  const dow = new Date(year, monthIndex, day).getDay();
  return dow === 0 || dow === 6;
}

/**
 * Daftar kebiasaan efektif untuk bulan tertentu dengan menggabungkan
 * master `habits` dan `monthOverrides["YYYY-MM"]`.
 * Kebiasaan "aktif" = baris yang namanya terisi.
 */
export function getEffectiveHabits(habits = [], monthOverrides = {}, year, monthIndex) {
  const monthKey = getMonthKey(year, monthIndex);
  const overridesForMonth = monthOverrides?.[monthKey] || {};

  return habits
    .map((habit) => {
      const ov = overridesForMonth[habit.id];
      const nama = ov && ov.nama !== undefined ? ov.nama : habit.nama;
      const targetRaw =
        ov && ov.targetPerBulan !== undefined ? ov.targetPerBulan : habit.targetPerBulan;
      const targetPerBulan =
        targetRaw === '' || targetRaw === null || targetRaw === undefined
          ? 0
          : Math.max(0, Number(targetRaw) || 0);

      return {
        ...habit,
        nama: String(nama ?? ''),
        targetPerBulan,
        isOverridden: Boolean(ov && (ov.nama !== undefined || ov.targetPerBulan !== undefined)),
        masterNama: habit.nama,
        masterTargetPerBulan: habit.targetPerBulan,
      };
    })
    .filter((h) => h.nama.trim().length > 0);
}

/**
 * Aturan status wajib:
 * - >= batasSangatBaik -> "Sangat Baik"
 * - >= batasCukupBaik  -> "Cukup Baik"
 * - selesai === 0      -> "Belum Mulai"
 * - selain itu         -> "Perlu Ditingkatkan"
 */
export function getStatus(done, pct, settings = {}) {
  const batasSangatBaik = Number(settings.batasSangatBaik ?? 80);
  const batasCukupBaik = Number(settings.batasCukupBaik ?? 50);

  if (done <= 0) return 'Belum Mulai';
  if (pct === null || pct === undefined || Number.isNaN(pct)) return 'Belum Mulai';
  if (pct >= batasSangatBaik) return 'Sangat Baik';
  if (pct >= batasCukupBaik) return 'Cukup Baik';
  return 'Perlu Ditingkatkan';
}

export function formatPercent(value, decimals = 1) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return `${value.toFixed(decimals).replace('.', ',')}%`;
}

export function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '0';
  return new Intl.NumberFormat('id-ID').format(value);
}

/**
 * Streak per kebiasaan: jumlah hari "done" beruntun sampai hari ini.
 * Jika hari ini belum diisi (undefined), hitung mulai dari kemarin
 * agar streak tidak terputus sebelum hari berakhir.
 * Otomatis melewati pergantian bulan & tahun.
 */
export function getHabitStreak(habitId, checks = {}, referenceDateKey = dateToKey(new Date())) {
  if (!habitId || !checks) return 0;

  let cursor = referenceDateKey;
  const todayVal = checks[cursor]?.[habitId];

  if (todayVal === 'missed') return 0;
  if (todayVal === undefined) {
    cursor = shiftDateKey(cursor, -1);
  }

  let streak = 0;
  let guard = 0;
  while (guard < 4000) {
    if (checks[cursor]?.[habitId] === 'done') {
      streak += 1;
      cursor = shiftDateKey(cursor, -1);
      guard += 1;
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Rekor streak terpanjang sepanjang riwayat untuk satu kebiasaan.
 */
export function getLongestStreak(habitId, checks = {}) {
  if (!habitId || !checks) return 0;
  const doneDates = Object.keys(checks)
    .filter((dk) => checks[dk]?.[habitId] === 'done')
    .sort();

  if (doneDates.length === 0) return 0;

  let best = 1;
  let current = 1;
  for (let i = 1; i < doneDates.length; i += 1) {
    const prevNext = shiftDateKey(doneDates[i - 1], 1);
    if (doneDates[i] === prevNext) {
      current += 1;
      if (current > best) best = current;
    } else {
      current = 1;
    }
  }
  return best;
}

/**
 * Hitung lencana streak (3, 7, 14, 30 hari) yang sudah diraih.
 */
export function getEarnedBadges(habits = [], checks = {}, referenceDateKey = dateToKey(new Date())) {
  let maxStreakOverall = 0;

  for (const habit of habits) {
    if (!(habit.nama || '').trim()) continue;
    const current = getHabitStreak(habit.id, checks, referenceDateKey);
    const longest = getLongestStreak(habit.id, checks);
    const best = Math.max(current, longest);
    if (best > maxStreakOverall) maxStreakOverall = best;
  }

  return {
    maxStreakOverall,
    badges: STREAK_BADGES.map((b) => ({
      ...b,
      unlocked: maxStreakOverall >= b.days,
    })),
  };
}

/**
 * Blok minggu tetap:
 * 1: 1-7, 2: 8-14, 3: 15-21, 4: 22-28, 5: 29-akhir bulan
 */
export function getWeekBlocks(year, monthIndex) {
  const daysInMonth = getDaysInMonth(year, monthIndex);
  const defs = [
    { week: 1, start: 1, end: Math.min(7, daysInMonth) },
    { week: 2, start: 8, end: Math.min(14, daysInMonth) },
    { week: 3, start: 15, end: Math.min(21, daysInMonth) },
    { week: 4, start: 22, end: Math.min(28, daysInMonth) },
    { week: 5, start: 29, end: daysInMonth },
  ];

  return defs.map((def) => {
    const days = [];
    if (def.start <= daysInMonth && def.end >= def.start) {
      for (let d = def.start; d <= def.end; d += 1) {
        days.push(d);
      }
    }
    return {
      week: def.week,
      label: `Minggu ${def.week}`,
      start: days.length > 0 ? def.start : null,
      end: days.length > 0 ? def.end : null,
      rangeLabel:
        days.length > 0
          ? def.start === def.end
            ? `${def.start}`
            : `${def.start}–${def.end}`
          : '-',
      days,
    };
  });
}

/**
 * Perhitungan lengkap satu bulan
 */
export function calculateMonthStats({
  year,
  monthIndex,
  habits = [],
  checks = {},
  monthOverrides = {},
  settings = {},
}) {
  const daysInMonth = getDaysInMonth(year, monthIndex);
  const activeHabits = getEffectiveHabits(habits, monthOverrides, year, monthIndex);
  const activeHabitCount = activeHabits.length;
  const monthKey = getMonthKey(year, monthIndex);

  const habitStats = activeHabits.map((habit) => {
    let done = 0;
    let missed = 0;

    for (let day = 1; day <= daysInMonth; day += 1) {
      const val = checks?.[getDateKey(year, monthIndex, day)]?.[habit.id];
      if (val === 'done') done += 1;
      else if (val === 'missed') missed += 1;
    }

    const target = Number(habit.targetPerBulan) || 0;
    const pct = target > 0 ? (done / target) * 100 : null;
    const status = getStatus(done, pct, settings);

    return {
      id: habit.id,
      kategoriId: habit.kategoriId,
      nama: habit.nama,
      catatan: habit.catatan || '',
      target,
      done,
      missed,
      pct,
      status,
      isOverridden: habit.isOverridden,
      masterNama: habit.masterNama,
      masterTargetPerBulan: habit.masterTargetPerBulan,
    };
  });

  const dailyStats = [];
  let maxDailyPct = 0;
  let activeCheckDays = 0;

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateKey = getDateKey(year, monthIndex, day);
    const dayChecks = checks?.[dateKey] || {};
    let done = 0;
    let missed = 0;

    for (const habit of activeHabits) {
      const val = dayChecks[habit.id];
      if (val === 'done') done += 1;
      else if (val === 'missed') missed += 1;
    }

    const pct = activeHabitCount > 0 ? (done / activeHabitCount) * 100 : 0;
    if (done > 0) activeCheckDays += 1;
    if (pct > maxDailyPct) maxDailyPct = pct;

    dailyStats.push({
      day,
      dateKey,
      dayName: getDayNameShort(year, monthIndex, day),
      isWeekend: isWeekendDay(year, monthIndex, day),
      done,
      missed,
      activeHabitCount,
      pct,
    });
  }

  const totalDone = habitStats.reduce((sum, h) => sum + h.done, 0);
  const totalTarget = habitStats.reduce((sum, h) => sum + h.target, 0);
  const monthPct = totalTarget > 0 ? (totalDone / totalTarget) * 100 : null;
  const monthStatus = getStatus(totalDone, monthPct, settings);
  const avgHabitsPerDay = activeCheckDays > 0 ? totalDone / activeCheckDays : 0;

  const weekBlocks = getWeekBlocks(year, monthIndex);
  const weeklyStats = weekBlocks.map((block) => {
    if (block.days.length === 0) {
      return {
        week: block.week,
        label: block.label,
        rangeLabel: '-',
        dayCount: 0,
        done: null,
        max: null,
        pct: null,
        status: '-',
      };
    }

    const done = block.days.reduce((sum, d) => sum + (dailyStats[d - 1]?.done || 0), 0);
    const max = block.days.length * activeHabitCount;
    const pct = max > 0 ? (done / max) * 100 : null;
    const status = getStatus(done, pct, settings);

    return {
      week: block.week,
      label: block.label,
      rangeLabel: block.rangeLabel,
      dayCount: block.days.length,
      done,
      max,
      pct,
      status,
    };
  });

  const categories = settings.kategori || [];
  const categoryStats = categories.map((cat) => {
    const isSlotEmpty = !(cat.nama || '').trim();
    const habitsInCat = habitStats.filter((h) => h.kategoriId === cat.id);
    const count = habitsInCat.length;
    const target = habitsInCat.reduce((sum, h) => sum + h.target, 0);
    const done = habitsInCat.reduce((sum, h) => sum + h.done, 0);
    const pct = target > 0 ? (done / target) * 100 : null;
    const status = count > 0 ? getStatus(done, pct, settings) : 'Belum Mulai';

    return {
      id: cat.id,
      nama: isSlotEmpty ? '(Slot Kosong)' : cat.nama,
      rawNama: cat.nama,
      emoji: cat.emoji || '✨',
      warna: cat.warna || '#0d9488',
      deskripsi: cat.deskripsi || '',
      isSlotEmpty,
      habitCount: count,
      target,
      done,
      pct,
      status,
    };
  });

  return {
    year,
    monthIndex,
    monthKey,
    monthName: MONTH_NAMES[monthIndex],
    monthShort: MONTH_SHORT_NAMES[monthIndex],
    daysInMonth,
    activeHabitCount,
    totalDone,
    totalTarget,
    monthPct,
    monthStatus,
    bestDailyPct: activeHabitCount > 0 ? maxDailyPct : 0,
    activeCheckDays,
    avgHabitsPerDay,
    habitStats,
    dailyStats,
    weeklyStats,
    weekBlocks,
    categoryStats,
  };
}

/**
 * Perhitungan rekap 1 tahun penuh (Jan–Des)
 */
export function calculateYearStats({
  year,
  habits = [],
  checks = {},
  monthOverrides = {},
  settings = {},
}) {
  const months = [];
  for (let m = 0; m < 12; m += 1) {
    months.push(
      calculateMonthStats({
        year,
        monthIndex: m,
        habits,
        checks,
        monthOverrides,
        settings,
      }),
    );
  }

  const totalDone = months.reduce((sum, m) => sum + m.totalDone, 0);
  const totalTarget = months.reduce((sum, m) => sum + m.totalTarget, 0);

  const activeMonths = months.filter((m) => m.totalDone > 0);
  const activeMonthCount = activeMonths.length;
  const activeMonthsDone = activeMonths.reduce((sum, m) => sum + m.totalDone, 0);
  const activeMonthsTarget = activeMonths.reduce((sum, m) => sum + m.totalTarget, 0);

  const activeAveragePct =
    activeMonthsTarget > 0 ? (activeMonthsDone / activeMonthsTarget) * 100 : null;
  const totalPct = totalTarget > 0 ? (totalDone / totalTarget) * 100 : null;

  return {
    year,
    months,
    totalDone,
    totalTarget,
    totalPct,
    activeMonthCount,
    activeMonthsDone,
    activeMonthsTarget,
    activeAveragePct,
    totalStatusLabel: 'Rata-rata Aktif',
    activeAverageStatus: getStatus(activeMonthsDone, activeAveragePct, settings),
  };
}

/**
 * Satu kalimat ringkasan otomatis untuk Dashboard.
 */
export function generateDashboardSummary(monthStats, settings = {}) {
  if (!monthStats || monthStats.activeHabitCount === 0) {
    return 'Belum ada kebiasaan aktif. Tambahkan kebiasaan di Pengaturan untuk mulai memantau progresmu.';
  }
  if (monthStats.totalDone === 0) {
    return `${monthStats.monthName} belum dimulai. Yuk mulai dari satu kebiasaan kecil di halaman Hari Ini!`;
  }

  const pctNum = monthStats.monthPct !== null ? Math.round(monthStats.monthPct) : 0;
  const batasSangatBaik = Number(settings.batasSangatBaik ?? 80);
  const batasCukupBaik = Number(settings.batasCukupBaik ?? 50);

  let tone = 'terus semangat';
  if (pctNum >= batasSangatBaik) tone = 'luar biasa';
  else if (pctNum >= batasCukupBaik) tone = 'cukup baik';

  const withPct = monthStats.habitStats.filter((h) => h.pct !== null);
  if (withPct.length === 0) {
    return `${monthStats.monthName} kamu ${pctNum}% — ${tone}!`;
  }

  const sorted = [...withPct].sort((a, b) => (b.pct || 0) - (a.pct || 0));
  const strongest = sorted[0];
  const weakest = sorted[sorted.length - 1];

  if (strongest.id === weakest.id) {
    return `${monthStats.monthName} kamu ${pctNum}% — ${tone}! Kebiasaan terkuat: ${strongest.nama}.`;
  }

  return `${monthStats.monthName} kamu ${pctNum}% — ${tone}! Kebiasaan terkuat: ${strongest.nama}. Perlu perhatian: ${weakest.nama}.`;
}
