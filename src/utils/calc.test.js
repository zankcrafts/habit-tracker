import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFixedTestFixture,
  createDefaultHabits,
  createDefaultSettings,
} from '../data/seed.js';
import {
  calculateMonthStats,
  calculateYearStats,
  getDaysInMonth,
  getEffectiveHabits,
  getHabitStreak,
  getStatus,
  isLeapYear,
} from './calc.js';

test('fixture tetap 2026 menghasilkan angka wajib persis', () => {
  const settings = createDefaultSettings();
  const habits = createDefaultHabits();
  const checks = buildFixedTestFixture(2026, habits);

  const yearStats = calculateYearStats({
    year: 2026,
    habits,
    checks,
    monthOverrides: {},
    settings,
  });

  const jan = yearStats.months[0];
  const feb = yearStats.months[1];
  const mar = yearStats.months[2];

  // Januari 2026: 273 dari 296 (92,23%)
  assert.equal(jan.totalDone, 273);
  assert.equal(jan.totalTarget, 296);
  assert.equal(Number(jan.monthPct.toFixed(2)), 92.23);

  // Februari 2026: 282 dari 296 (95,27%), rekor harian 100%, rata-rata 10,1 kebiasaan/hari
  assert.equal(feb.totalDone, 282);
  assert.equal(feb.totalTarget, 296);
  assert.equal(Number(feb.monthPct.toFixed(2)), 95.27);
  assert.equal(Math.round(feb.bestDailyPct), 100);
  assert.equal(Number(feb.avgHabitsPerDay.toFixed(1)), 10.1);

  // Maret 2026 (tgl 1–14): 145 dari 296 (48,99%)
  assert.equal(mar.totalDone, 145);
  assert.equal(mar.totalTarget, 296);
  assert.equal(Number(mar.monthPct.toFixed(2)), 48.99);

  // Total 1 tahun: 700 / 3.552; rata-rata aktif: 78,83% atas 3 bulan aktif
  assert.equal(yearStats.totalDone, 700);
  assert.equal(yearStats.totalTarget, 3552);
  assert.equal(yearStats.activeMonthCount, 3);
  assert.equal(Number(yearStats.activeAveragePct.toFixed(2)), 78.83);
});

test('tahun kabisat: Februari 2024 punya 29 hari, Februari 2026 punya 28 hari', () => {
  assert.equal(isLeapYear(2024), true);
  assert.equal(isLeapYear(2026), false);
  assert.equal(getDaysInMonth(2024, 1), 29);
  assert.equal(getDaysInMonth(2026, 1), 28);
});

test('batas status tepat di 80%, 50%, di bawah 50%, dan 0 selesai', () => {
  const settings = { batasSangatBaik: 80, batasCukupBaik: 50 };

  assert.equal(getStatus(8, 80, settings), 'Sangat Baik');
  assert.equal(getStatus(9, 79.9, settings), 'Cukup Baik');
  assert.equal(getStatus(5, 50, settings), 'Cukup Baik');
  assert.equal(getStatus(4, 49.9, settings), 'Perlu Ditingkatkan');
  assert.equal(getStatus(0, 0, settings), 'Belum Mulai');
  assert.equal(getStatus(0, null, settings), 'Belum Mulai');
});

test('persentase kebiasaan boleh melebihi 100% tanpa di-cap', () => {
  const settings = createDefaultSettings();
  const habits = [{ id: 'h1', kategoriId: 'kat-1', nama: 'Olahraga', targetPerBulan: 20 }];
  const checks = {};
  for (let d = 1; d <= 22; d += 1) {
    checks[`2026-01-${String(d).padStart(2, '0')}`] = { h1: 'done' };
  }

  const stats = calculateMonthStats({
    year: 2026,
    monthIndex: 0,
    habits,
    checks,
    monthOverrides: {},
    settings,
  });

  assert.equal(stats.habitStats[0].done, 22);
  assert.equal(Number(stats.habitStats[0].pct.toFixed(2)), 110);
});

test('streak melewati pergantian bulan dan tidak putus jika hari ini belum diisi', () => {
  const checks = {
    '2026-01-29': { h1: 'done' },
    '2026-01-30': { h1: 'done' },
    '2026-01-31': { h1: 'done' },
    '2026-02-01': { h1: 'done' },
    '2026-02-02': { h1: 'done' },
  };

  // Jika hari ini 2 Feb sudah done -> 5 hari beruntun
  assert.equal(getHabitStreak('h1', checks, '2026-02-02'), 5);
  // Jika hari ini 3 Feb belum diisi -> tetap 5 hari (dihitung sampai kemarin)
  assert.equal(getHabitStreak('h1', checks, '2026-02-03'), 5);
  // Jika hari ini 3 Feb ditandai missed -> streak jadi 0
  checks['2026-02-03'] = { h1: 'missed' };
  assert.equal(getHabitStreak('h1', checks, '2026-02-03'), 0);
});

test('state kosong tidak menghasilkan NaN atau pembagian nol', () => {
  const settings = createDefaultSettings();
  const yearStats = calculateYearStats({
    year: 2026,
    habits: [],
    checks: {},
    monthOverrides: {},
    settings,
  });

  assert.equal(yearStats.totalDone, 0);
  assert.equal(yearStats.totalTarget, 0);
  assert.equal(yearStats.activeAveragePct, null);
  assert.equal(yearStats.months[0].bestDailyPct, 0);
  assert.equal(yearStats.months[0].avgHabitsPerDay, 0);
  assert.equal(yearStats.months[1].weeklyStats[4].rangeLabel, '-');
});

test('monthOverrides hanya memengaruhi bulan terkait', () => {
  const habits = [{ id: 'h1', kategoriId: 'kat-1', nama: 'Baca', targetPerBulan: 20 }];
  const overrides = {
    '2026-02': { h1: { nama: 'Baca 30 Mnt', targetPerBulan: 15 } },
  };

  const jan = getEffectiveHabits(habits, overrides, 2026, 0);
  const feb = getEffectiveHabits(habits, overrides, 2026, 1);

  assert.equal(jan[0].nama, 'Baca');
  assert.equal(jan[0].targetPerBulan, 20);
  assert.equal(feb[0].nama, 'Baca 30 Mnt');
  assert.equal(feb[0].targetPerBulan, 15);
});
