import React from 'react';
import {
  CheckCircle2,
  Grid3X3,
  BarChart3,
  Sparkles,
  Settings,
  HelpCircle,
  WifiOff,
  Download,
  RefreshCw,
  HardDriveDownload,
  X,
} from 'lucide-react';
import { ID } from '../i18n/id.js';

export const NAV_ITEMS = [
  { id: 'hari-ini', label: ID.nav.hariIni, icon: CheckCircle2 },
  { id: 'bulanan', label: ID.nav.bulanan, icon: Grid3X3 },
  { id: 'dashboard', label: ID.nav.dashboard, icon: BarChart3 },
  { id: 'refleksi', label: ID.nav.refleksi, icon: Sparkles },
  { id: 'pengaturan', label: ID.nav.pengaturan, icon: Settings },
];

export function Layout({
  activeTab,
  onTabChange,
  settings,
  pwa,
  onOpenHelp,
  shouldRemindBackup,
  onQuickBackup,
  onDismissBackupReminder,
  coachmarkStep,
  children,
}) {
  return (
    <div className="min-h-[100dvh] flex flex-col lg:flex-row">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 z-30">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <img
              src="./icons/icon.svg"
              alt="Logo HabitKu"
              className="h-10 w-10 rounded-xl shrink-0 shadow-sm"
            />
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                {settings.judul || ID.appName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {ID.appEdition} • {settings.tahun}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Menu utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const isCoachTarget =
              (coachmarkStep === 1 && item.id === 'dashboard') ||
              (coachmarkStep === 2 && item.id === 'pengaturan');

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`w-full min-h-[46px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition ${
                  active
                    ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800/70'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white border border-transparent'
                } ${isCoachTarget ? 'coachmark-ring' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          {pwa.isOffline && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 text-xs font-bold">
              <WifiOff className="h-4 w-4 shrink-0" />
              <span>{ID.offline.badge}</span>
            </div>
          )}

          {pwa.canInstall && (
            <button
              type="button"
              onClick={pwa.promptInstall}
              className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm transition"
            >
              <Download className="h-4 w-4" />
              <span>{ID.install.button}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenHelp}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition"
          >
            <HelpCircle className="h-4 w-4" />
            <span>{ID.nav.bantuan}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Topbar Mobile */}
        <header className="lg:hidden sticky top-0 z-20 safe-top bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 min-h-[56px]">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="./icons/icon.svg"
                alt="Logo HabitKu"
                className="h-8 w-8 rounded-lg shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-extrabold truncate text-slate-900 dark:text-white">
                  {settings.judul || ID.appName}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  {settings.tahun}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {pwa.isOffline && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 text-[11px] font-bold">
                  <WifiOff className="h-3 w-3" />
                  <span>Offline</span>
                </span>
              )}
              <button
                type="button"
                onClick={onOpenHelp}
                className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition"
                aria-label="Buka bantuan halaman ini"
              >
                <HelpCircle className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <span>{ID.nav.bantuan}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Banner Update PWA */}
        {pwa.needRefresh && (
          <div className="bg-teal-600 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
            <div className="flex items-center gap-2 font-semibold">
              <RefreshCw className="h-4 w-4 shrink-0" />
              <span>{ID.offline.updateReady}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={pwa.updateApp}
                className="min-h-[36px] px-3.5 rounded-xl bg-white text-teal-800 text-xs font-extrabold hover:bg-teal-50 transition"
              >
                {ID.offline.reload}
              </button>
              <button
                type="button"
                onClick={pwa.dismissRefresh}
                className="p-1.5 rounded-lg hover:bg-white/15"
                aria-label={ID.common.tutup}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Pengingat Pasang Aplikasi (Mobile Android / iOS, disembunyikan jika sudah standalone) */}
        {!pwa.isStandalone && (pwa.canInstall || pwa.isIOS) && activeTab === 'hari-ini' && (
          <div className="px-4 sm:px-6 lg:px-8 pt-4">
            <div className="surface-soft p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-teal-50 to-violet-50 dark:from-teal-950/40 dark:to-violet-950/40 border-teal-200/80 dark:border-teal-800/70">
              <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                <p className="font-bold text-slate-900 dark:text-white">
                  {pwa.canInstall ? ID.install.bannerTitle : ID.install.iosTitle}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {pwa.canInstall ? ID.install.bannerDesc : ID.install.iosStep}
                </p>
              </div>
              {pwa.canInstall && (
                <button
                  type="button"
                  onClick={pwa.promptInstall}
                  className="min-h-[44px] px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition"
                >
                  <Download className="h-4 w-4" />
                  <span>{ID.install.button}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Pengingat Lembut Backup Tiap 7 Hari */}
        {shouldRemindBackup && (
          <div className="px-4 sm:px-6 lg:px-8 pt-4">
            <div className="surface-soft p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-amber-200 dark:border-amber-800/70 bg-amber-50/90 dark:bg-amber-950/35">
              <div className="flex items-start gap-2.5">
                <HardDriveDownload className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {ID.backupReminder.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {ID.backupReminder.desc}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onQuickBackup}
                  className="min-h-[40px] px-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition"
                >
                  {ID.backupReminder.action}
                </button>
                <button
                  type="button"
                  onClick={onDismissBackupReminder}
                  className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-amber-100 dark:hover:bg-amber-900/40"
                >
                  {ID.backupReminder.later}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Isi Halaman */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Bottom Navigation Mobile (5 tab dengan ikon + label teks) */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 safe-bottom"
        aria-label="Navigasi bawah"
      >
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const isCoachTarget =
              (coachmarkStep === 1 && item.id === 'dashboard') ||
              (coachmarkStep === 2 && item.id === 'pengaturan');

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`min-h-[60px] flex flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold transition ${
                  active
                    ? 'text-teal-600 dark:text-teal-400'
                    : 'text-slate-500 dark:text-slate-400'
                } ${isCoachTarget ? 'coachmark-ring rounded-xl bg-white dark:bg-slate-900' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <span
                  className={`px-3 py-1 rounded-full transition-colors ${
                    active ? 'bg-teal-100/80 dark:bg-teal-950/80' : ''
                  }`}
                >
                  <Icon className={`h-5 w-5 ${active ? 'stroke-[2.5]' : ''}`} />
                </span>
                <span className="truncate max-w-full">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
