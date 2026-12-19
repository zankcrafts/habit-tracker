import React, { useState } from 'react';
import { useHabitStore } from './store/useHabitStore.js';
import { usePWA } from './hooks/usePWA.js';
import { Layout } from './components/Layout.jsx';
import { HariIni } from './components/HariIni.jsx';
import { TrackerBulanan } from './components/TrackerBulanan.jsx';
import { Dashboard } from './components/Dashboard.jsx';
import { RefleksiTarget } from './components/RefleksiTarget.jsx';
import { Pengaturan } from './components/Pengaturan.jsx';
import { HelpModal, Panduan } from './components/Panduan.jsx';
import { CoachmarkBanner, Onboarding } from './components/Onboarding.jsx';
import { ConfirmDialog } from './components/ConfirmDialog.jsx';
import { Toast } from './components/Toast.jsx';

export default function App() {
  const store = useHabitStore();
  const pwa = usePWA();

  const [activeTab, setActiveTab] = useState('hari-ini');
  const [helpOpen, setHelpOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmSimOpen, setConfirmSimOpen] = useState(false);
  const [coachmarkStep, setCoachmarkStep] = useState(null);

  const handleFinishOnboarding = (useTemplate) => {
    store.completeOnboarding(useTemplate);
    setActiveTab('hari-ini');
    setCoachmarkStep(0);
  };

  const handleNextCoachmark = () => {
    setCoachmarkStep((prev) => {
      if (prev === null || prev >= 2) return null;
      return prev + 1;
    });
  };

  return (
    <>
      <Layout
        activeTab={activeTab}
        onTabChange={setActiveTab}
        settings={store.state.settings}
        pwa={pwa}
        onOpenHelp={() => setHelpOpen(true)}
        shouldRemindBackup={store.shouldRemindBackup}
        onQuickBackup={store.exportBackup}
        onDismissBackupReminder={store.dismissBackupReminder}
        coachmarkStep={coachmarkStep}
      >
        {activeTab === 'hari-ini' && (
          <HariIni
            state={store.state}
            selectedDateKey={store.selectedDateKey}
            onSelectDateKey={store.setSelectedDateKey}
            onCycleCheck={store.cycleCheckByDateKey}
            onGoToSettings={() => setActiveTab('pengaturan')}
            coachmarkStep={coachmarkStep}
          />
        )}

        {activeTab === 'bulanan' && (
          <TrackerBulanan
            state={store.state}
            selectedMonth={store.selectedMonth}
            onSelectMonth={store.setSelectedMonth}
            onCycleCheck={store.cycleCheck}
            onSetCheck={store.setCheck}
            onClearMonth={store.clearMonthChecks}
            onSetOverride={store.setMonthHabitOverride}
            onClearOverride={store.clearMonthHabitOverride}
          />
        )}

        {activeTab === 'dashboard' && (
          <Dashboard
            state={store.state}
            selectedMonth={store.selectedMonth}
            onSelectMonth={store.setSelectedMonth}
            isDark={store.isDark}
            earnedBadgesInfo={store.earnedBadgesInfo}
            onGoToToday={() => setActiveTab('hari-ini')}
            onRequestSimulation={() => setConfirmSimOpen(true)}
            showToast={store.showToast}
          />
        )}

        {activeTab === 'refleksi' && (
          <RefleksiTarget
            state={store.state}
            onUpdateGoal={store.updateGoal}
            onUpdateReflection={store.updateReflection}
          />
        )}

        {activeTab === 'pengaturan' && (
          <Pengaturan
            state={store.state}
            pwa={pwa}
            onUpdateSettings={store.updateSettings}
            onUpdateCategory={store.updateCategory}
            onAddCategory={store.addCategory}
            onDeleteCategory={store.deleteCategory}
            onAddHabit={store.addHabit}
            onUpdateHabit={store.updateHabit}
            onDeleteHabit={store.deleteHabit}
            onMoveHabit={store.moveHabit}
            onExportBackup={store.exportBackup}
            onImportBackup={store.importBackup}
            onRequestSimulation={() => setConfirmSimOpen(true)}
            onRequestReset={() => setConfirmResetOpen(true)}
            onRepeatOnboarding={store.reopenOnboarding}
          />
        )}

        {activeTab === 'bantuan' && (
          <Panduan onBack={() => setActiveTab('hari-ini')} />
        )}
      </Layout>

      {/* Onboarding pertama kali */}
      {!store.state.meta.onboardingSelesai && (
        <Onboarding onComplete={handleFinishOnboarding} />
      )}

      {/* Tur singkat (coachmark 3 langkah) */}
      <CoachmarkBanner
        step={coachmarkStep}
        onNext={handleNextCoachmark}
        onSkip={() => setCoachmarkStep(null)}
      />

      {/* Bantuan kontekstual "?" */}
      <HelpModal
        open={helpOpen}
        activeTab={activeTab}
        onClose={() => setHelpOpen(false)}
        onOpenFullGuide={() => setActiveTab('bantuan')}
      />

      {/* Dialog konfirmasi muat data contoh */}
      <ConfirmDialog
        open={confirmSimOpen}
        title="Muat data contoh?"
        message="Data contoh realistis akan diisi untuk Januari penuh, Februari penuh, dan Maret tanggal 1–14. Data centang yang ada sebelumnya akan diganti."
        confirmLabel="Ya, Muat Contoh"
        danger={false}
        onConfirm={store.loadSimulation}
        onCancel={() => setConfirmSimOpen(false)}
      />

      {/* Dialog konfirmasi hapus semua data */}
      <ConfirmDialog
        open={confirmResetOpen}
        title="Hapus semua data?"
        message="Seluruh data centang, refleksi, dan pengaturan akan dikembalikan ke awal. Setelah dihapus, kamu masih bisa menekan tombol Urungkan di notifikasi."
        confirmLabel="Ya, Hapus Semua"
        danger
        onConfirm={store.resetAllData}
        onCancel={() => setConfirmResetOpen(false)}
      />

      <Toast
        toast={store.toast}
        onDismiss={store.dismissToast}
        onUndo={store.handleUndo}
      />
    </>
  );
}
