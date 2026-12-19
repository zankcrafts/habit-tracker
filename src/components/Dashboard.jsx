import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  Target,
  Flame,
  CheckCircle2,
  TrendingUp,
  Share2,
  Sparkles,
  Award,
  ArrowRight,
  FlaskConical,
} from 'lucide-react';
import { ID } from '../i18n/id.js';
import {
  calculateYearStats,
  formatNumber,
  formatPercent,
  generateDashboardSummary,
} from '../utils/calc.js';
import { MonthSelector } from './MonthSelector.jsx';
import { StatusBadge } from './StatusBadge.jsx';
import { InfoTip } from './InfoTip.jsx';

function ChartTooltip({ active, payload, label, suffix = '', isDark }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      className={`rounded-xl border px-3 py-2 shadow-lg text-xs ${
        isDark
          ? 'bg-slate-900 border-slate-700 text-slate-100'
          : 'bg-white border-slate-200 text-slate-800'
      }`}
    >
      {label && <p className="font-bold mb-1">{label}</p>}
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-2">
          <span
            className="inline-block w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: entry.color || entry.payload?.fill || '#0d9488' }}
          />
          <span className="font-medium">{entry.name}:</span>
          <span className="font-bold">
            {typeof entry.value === 'number'
              ? `${entry.value.toFixed(suffix === '%' ? 1 : 0).replace('.', ',')}${suffix}`
              : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * Buat gambar ringkasan (canvas) untuk dibagikan atau diunduh.
 */
async function shareProgressCanvas({ settings, monthStats, yearStats, earnedBadgesInfo, showToast }) {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');

    // Gradient background
    const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
    grad.addColorStop(0, '#0f766e');
    grad.addColorStop(0.55, '#0d9488');
    grad.addColorStop(1, '#6d28d9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1080);

    // White card
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(72, 92, 936, 896, 48);
    ctx.fill();

    // Header
    ctx.fillStyle = '#0d9488';
    ctx.font = 'bold 30px system-ui, -apple-system, sans-serif';
    ctx.fillText((settings.judul || 'Habit Tracker Produktif').toUpperCase(), 132, 190);

    ctx.fillStyle = '#0f172a';
    ctx.font = '800 58px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${monthStats.monthName} ${monthStats.year}`, 132, 265);

    // Big KPI
    const pctText = monthStats.monthPct !== null ? formatPercent(monthStats.monthPct, 1) : '—';
    ctx.fillStyle = '#0f766e';
    ctx.font = '800 132px system-ui, -apple-system, sans-serif';
    ctx.fillText(pctText, 132, 430);

    ctx.fillStyle = '#475569';
    ctx.font = '600 32px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      `Selesai ${formatNumber(monthStats.totalDone)} dari ${formatNumber(monthStats.totalTarget)} target`,
      132,
      492,
    );

    // 3 mini stat boxes
    const boxes = [
      { label: 'Rekor Harian', val: formatPercent(monthStats.bestDailyPct, 0) },
      { label: 'Total 1 Tahun', val: `${formatNumber(yearStats.totalDone)} ✓` },
      { label: 'Streak Terbaik', val: `${earnedBadgesInfo.maxStreakOverall} hari` },
    ];
    boxes.forEach((b, i) => {
      const bx = 132 + i * 280;
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.roundRect(bx, 560, 256, 150, 26);
      ctx.fill();

      ctx.fillStyle = '#64748b';
      ctx.font = '600 24px system-ui, -apple-system, sans-serif';
      ctx.fillText(b.label, bx + 28, 616);

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 44px system-ui, -apple-system, sans-serif';
      ctx.fillText(b.val, bx + 28, 678);
    });

    // Summary line
    ctx.fillStyle = '#334155';
    ctx.font = '500 28px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Status bulan ini: ${monthStats.monthStatus}`, 132, 795);
    ctx.fillText(
      `Rata-rata tahunan (${yearStats.activeMonthCount} bulan aktif): ${
        yearStats.activeAveragePct !== null ? formatPercent(yearStats.activeAveragePct, 2) : '—'
      }`,
      132,
      845,
    );

    // Footer
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 24px system-ui, -apple-system, sans-serif';
    ctx.fillText('Dicatat setiap hari dengan HabitKu • Tanpa internet', 132, 932);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return;

    const fileName = `progres-${monthStats.monthName.toLowerCase()}-${monthStats.year}.png`;
    const file = new File([blob], fileName, { type: 'image/png' });

    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({
        title: `Progres Kebiasaan ${monthStats.monthName} ${monthStats.year}`,
        text: `Capaian kebiasaan ku bulan ${monthStats.monthName} ${monthStats.year}: ${pctText}!`,
        files: [file],
      });
      showToast(ID.toasts.shareSuccess);
      return;
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(ID.toasts.shareDownloaded);
  } catch {
    showToast('Belum bisa membuat gambar progres. Coba lagi nanti.', 'error');
  }
}

export function Dashboard({
  state,
  selectedMonth,
  onSelectMonth,
  isDark,
  earnedBadgesInfo,
  onGoToToday,
  onRequestSimulation,
  showToast,
}) {
  const { settings, habits, checks, monthOverrides } = state;
  const year = settings.tahun;

  const yearStats = useMemo(
    () => calculateYearStats({ year, habits, checks, monthOverrides, settings }),
    [year, habits, checks, monthOverrides, settings],
  );

  const monthStats = yearStats.months[selectedMonth];
  const summarySentence = useMemo(
    () => generateDashboardSummary(monthStats, settings),
    [monthStats, settings],
  );

  // Kategori kosong disembunyikan di Dashboard
  const visibleCategories = useMemo(
    () => monthStats.categoryStats.filter((c) => !c.isSlotEmpty && c.habitCount > 0),
    [monthStats],
  );

  const monthlyChartData = useMemo(
    () =>
      yearStats.months.map((m) => ({
        name: m.monthShort,
        pct: m.monthPct !== null ? Number(m.monthPct.toFixed(2)) : 0,
      })),
    [yearStats],
  );

  const weeklyChartData = useMemo(
    () =>
      monthStats.weeklyStats.map((w) => ({
        name: w.label,
        pct: w.pct !== null ? Number(w.pct.toFixed(2)) : 0,
      })),
    [monthStats],
  );

  const categoryPieData = useMemo(
    () =>
      visibleCategories
        .filter((c) => c.done > 0)
        .map((c) => ({
          name: `${c.emoji} ${c.nama}`,
          value: c.done,
          fill: c.warna || '#0d9488',
        })),
    [visibleCategories],
  );

  const habitBarData = useMemo(
    () =>
      monthStats.habitStats.map((h) => ({
        name: h.nama.length > 24 ? `${h.nama.slice(0, 23)}…` : h.nama,
        selesai: h.done,
      })),
    [monthStats],
  );

  const axisColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const avgDailyFormatted = monthStats.avgHabitsPerDay.toFixed(1).replace('.', ',');

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800/70 text-teal-700 dark:text-teal-300 text-xs font-bold mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{ID.dashboard.badge} • {year}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {settings.judul || ID.appName}{' '}
            <span className="text-teal-600 dark:text-teal-400">{year}</span>
          </h1>
          <p className="mt-1.5 text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300 max-w-2xl">
            {summarySentence}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <MonthSelector selectedMonth={selectedMonth} onChange={onSelectMonth} year={year} />
          <button
            type="button"
            onClick={() =>
              shareProgressCanvas({
                settings,
                monthStats,
                yearStats,
                earnedBadgesInfo,
                showToast,
              })
            }
            className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-2xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white shadow-sm transition"
          >
            <Share2 className="h-4 w-4" />
            <span>{ID.dashboard.shareBtn}</span>
          </button>
        </div>
      </div>

      {/* Empty Banner jika bulan ini belum ada data */}
      {monthStats.totalDone === 0 && (
        <div className="surface-soft p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-teal-50 to-violet-50 dark:from-teal-950/40 dark:to-violet-950/40">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {ID.dashboard.emptyBannerTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              {ID.dashboard.emptyBannerDesc}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onGoToToday}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition"
            >
              <span>{ID.dashboard.goToday}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            {yearStats.totalDone === 0 && (
              <button
                type="button"
                onClick={onRequestSimulation}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-xl border border-violet-300 dark:border-violet-700 text-violet-700 dark:text-violet-300 bg-white dark:bg-slate-900 hover:bg-violet-50 text-xs font-bold transition"
              >
                <FlaskConical className="h-4 w-4" />
                <span>{ID.dashboard.loadSample}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 4 Kartu KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="surface-card p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <span>{monthStats.monthName}</span>
                <InfoTip text={ID.dashboard.infoTips.monthPct} />
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
                {monthStats.monthPct !== null ? formatPercent(monthStats.monthPct, 2) : '—'}
              </p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-teal-100 dark:bg-teal-950/70 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
              <Target className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {ID.dashboard.kpi.monthSub(
                formatNumber(monthStats.totalDone),
                formatNumber(monthStats.totalTarget),
              )}
            </p>
            <StatusBadge status={monthStats.monthStatus} size="xs" />
          </div>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <span>{ID.dashboard.kpi.bestDay}</span>
                <InfoTip text={ID.dashboard.infoTips.bestDay} />
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
                {formatPercent(monthStats.bestDailyPct, 0)}
              </p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Flame className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-medium text-slate-600 dark:text-slate-400">
            {ID.dashboard.kpi.bestDaySub(avgDailyFormatted)}
          </p>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <span>{ID.dashboard.kpi.yearTotal}</span>
                <InfoTip text={ID.dashboard.infoTips.yearTotal} />
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
                {formatNumber(yearStats.totalDone)}
              </p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-medium text-slate-600 dark:text-slate-400">
            {ID.dashboard.kpi.yearTotalSub(formatNumber(yearStats.totalTarget))}
          </p>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <span>{ID.dashboard.kpi.yearAvg}</span>
                <InfoTip text={ID.dashboard.infoTips.yearAvg} />
              </p>
              <p className="mt-2 text-3xl font-extrabold text-violet-600 dark:text-violet-400">
                {yearStats.activeAveragePct !== null
                  ? formatPercent(yearStats.activeAveragePct, 2)
                  : '—'}
              </p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-violet-100 dark:bg-violet-950/70 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-medium text-slate-600 dark:text-slate-400">
            {ID.dashboard.kpi.yearAvgSub(yearStats.activeMonthCount)}
          </p>
        </div>
      </div>

      {/* Lencana Streak */}
      <section className="surface-card p-5">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {ID.dashboard.badgesTitle}
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Rekor terbaik: {earnedBadgesInfo.maxStreakOverall} hari
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {earnedBadgesInfo.badges.map((b) => (
            <div
              key={b.days}
              className={`rounded-2xl border p-3.5 text-center transition ${
                b.unlocked
                  ? 'bg-amber-50/90 dark:bg-amber-950/35 border-amber-300 dark:border-amber-700'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-50 grayscale'
              }`}
            >
              <div className="text-3xl" aria-hidden="true">{b.emoji}</div>
              <p className="mt-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
                {b.title}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                {b.unlocked ? b.desc : 'Belum terbuka'}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4 Grafik Recharts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="surface-card p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            Capaian % per Bulan (Jan–Des)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Selalu menampilkan 12 bulan utuh tahun {year}
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="monthGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0d9488" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.75} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} unit="%" />
                <Tooltip content={<ChartTooltip suffix="%" isDark={isDark} />} />
                <Bar dataKey="pct" name="Capaian" fill="url(#monthGrad)" radius={[8, 8, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            Capaian % per Minggu — {monthStats.monthName}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Blok tetap: 1–7, 8–14, 15–21, 22–28, 29–akhir
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="weekGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#a78bfa" stopOpacity={0.8} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} unit="%" />
                <Tooltip content={<ChartTooltip suffix="%" isDark={isDark} />} />
                <Bar dataKey="pct" name="% Minggu" fill="url(#weekGrad)" radius={[8, 8, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            Komposisi Selesai per Kategori — {monthStats.monthName}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Distribusi centang selesai di tiap kategori
          </p>
          <div className="h-72 w-full">
            {categoryPieData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                Belum ada centang selesai di bulan ini.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryPieData} dataKey="value" nameKey="name" cx="50%" cy="45%" innerRadius={56} outerRadius={90} paddingAngle={3}>
                    {categoryPieData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip suffix=" selesai" isDark={isDark} />} />
                  <Legend wrapperStyle={{ fontSize: '12px', color: axisColor }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="surface-card p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            Selesai per Kebiasaan — {monthStats.monthName}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Jumlah hari bertanda selesai per kebiasaan aktif
          </p>
          <div className="h-72 w-full">
            {habitBarData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                Belum ada kebiasaan aktif.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={habitBarData} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                  <XAxis type="number" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={135} tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip suffix=" hari" isDark={isDark} />} />
                  <Bar dataKey="selesai" name="Selesai" fill="#0d9488" radius={[0, 8, 8, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Rekap 12 Bulan (Kartu geser di HP, Tabel di Desktop) */}
      <section className="surface-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Rekap Bulanan Jan–Des {year}
          </h2>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {yearStats.activeMonthCount} bulan aktif
          </span>
        </div>

        {/* Mobile Cards Scroll */}
        <div className="md:hidden p-4 flex gap-3 overflow-x-auto tracker-scroll">
          {yearStats.months.map((m) => {
            const active = m.monthIndex === selectedMonth;
            return (
              <button
                key={m.monthKey}
                type="button"
                onClick={() => onSelectMonth(m.monthIndex)}
                className={`min-w-[165px] shrink-0 text-left rounded-2xl border p-3.5 transition ${
                  active
                    ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-400'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700'
                }`}
              >
                <p className="text-sm font-bold text-slate-900 dark:text-white">{m.monthName}</p>
                <p className="mt-1 text-2xl font-extrabold text-teal-600 dark:text-teal-400">
                  {m.monthPct !== null ? formatPercent(m.monthPct, 1) : '—'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {m.totalDone} / {m.totalTarget} target
                </p>
                <div className="mt-2">
                  <StatusBadge status={m.monthStatus} size="xs" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/70 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <th className="text-left px-5 py-3">Bulan</th>
                <th className="text-right px-4 py-3">Target</th>
                <th className="text-right px-4 py-3">Selesai</th>
                <th className="text-right px-4 py-3">
                  <span className="inline-flex items-center gap-1">
                    % Target
                    <InfoTip text={ID.dashboard.infoTips.pctTarget} />
                  </span>
                </th>
                <th className="text-center px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {yearStats.months.map((m) => (
                <tr
                  key={m.monthKey}
                  onClick={() => onSelectMonth(m.monthIndex)}
                  className={`cursor-pointer transition-colors ${
                    m.monthIndex === selectedMonth
                      ? 'bg-teal-50/70 dark:bg-teal-950/30'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <td className="px-5 py-2.5 font-semibold text-slate-900 dark:text-white">{m.monthName}</td>
                  <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400">{formatNumber(m.totalTarget)}</td>
                  <td className="px-4 py-2.5 text-right font-bold text-slate-900 dark:text-white">{formatNumber(m.totalDone)}</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-slate-800 dark:text-slate-200">
                    {m.monthPct !== null ? formatPercent(m.monthPct, 2) : '—'}
                  </td>
                  <td className="px-5 py-2.5 text-center">
                    <StatusBadge status={m.monthStatus} size="xs" />
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-100 dark:bg-slate-800 font-bold border-t-2 border-slate-200 dark:border-slate-700">
                <td className="px-5 py-3 text-slate-900 dark:text-white">TOTAL 1 TAHUN</td>
                <td className="px-4 py-3 text-right">{formatNumber(yearStats.totalTarget)}</td>
                <td className="px-4 py-3 text-right text-teal-700 dark:text-teal-300">{formatNumber(yearStats.totalDone)}</td>
                <td className="px-4 py-3 text-right text-violet-700 dark:text-violet-300">
                  {yearStats.activeAveragePct !== null ? formatPercent(yearStats.activeAveragePct, 2) : '—'}
                </td>
                <td className="px-5 py-3 text-center">
                  <StatusBadge status="Rata-rata Aktif" size="xs" />
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Progres Mingguan & Capaian per Kategori */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Progres Mingguan — {monthStats.monthName}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                  <th className="text-left px-4 py-2.5">Minggu</th>
                  <th className="text-center px-2 py-2.5">Tanggal</th>
                  <th className="text-right px-2 py-2.5">Selesai</th>
                  <th className="text-right px-2 py-2.5">Maks</th>
                  <th className="text-right px-2 py-2.5">% Minggu</th>
                  <th className="text-center px-3 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {monthStats.weeklyStats.map((w) => (
                  <tr key={w.week}>
                    <td className="px-4 py-2.5 font-semibold">{w.label}</td>
                    <td className="px-2 py-2.5 text-center text-slate-500 dark:text-slate-400">{w.rangeLabel}</td>
                    <td className="px-2 py-2.5 text-right font-bold">{w.done !== null ? w.done : '-'}</td>
                    <td className="px-2 py-2.5 text-right text-slate-500 dark:text-slate-400">{w.max !== null ? w.max : '-'}</td>
                    <td className="px-2 py-2.5 text-right font-semibold">{w.pct !== null ? formatPercent(w.pct, 1) : '-'}</td>
                    <td className="px-3 py-2.5 text-center"><StatusBadge status={w.status} size="xs" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Capaian per Kategori — {monthStats.monthName}
            </h2>
          </div>
          {visibleCategories.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Belum ada kategori aktif dengan kebiasaan.
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {visibleCategories.map((c) => {
                const barW = c.pct !== null ? Math.min(100, Math.max(0, c.pct)) : 0;
                return (
                  <div key={c.id} className="rounded-2xl border border-slate-100 dark:border-slate-800 p-3.5 bg-slate-50/70 dark:bg-slate-800/40">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {c.emoji} {c.nama}
                      </span>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        {c.done}/{c.target} • {c.pct !== null ? formatPercent(c.pct, 1) : '—'}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${barW}%`, backgroundColor: c.warna || '#0d9488' }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {c.habitCount} kebiasaan aktif
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Progres per Kebiasaan */}
      <section className="surface-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Progres per Kebiasaan — {monthStats.monthName}
          </h2>
          <InfoTip text={ID.dashboard.infoTips.pctTarget} />
        </div>
        {monthStats.habitStats.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Belum ada kebiasaan aktif.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {monthStats.habitStats.map((h) => {
              const barW = h.pct !== null ? Math.min(100, Math.max(0, h.pct)) : 0;
              return (
                <div key={h.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{h.nama}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Selesai {h.done} dari target {h.target} hari
                    </p>
                  </div>
                  <div className="flex items-center gap-3 sm:w-64">
                    <div className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-teal-500 transition-all duration-300"
                        style={{ width: `${barW}%` }}
                      />
                    </div>
                    <span className="text-xs font-extrabold w-12 text-right text-slate-900 dark:text-white">
                      {h.pct !== null ? formatPercent(h.pct, 0) : '—'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
