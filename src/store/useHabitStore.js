import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CATEGORY_COLOR_OPTIONS,
  MAX_HABIT_NAME_LENGTH,
  createDefaultMeta,
  createDefaultSettings,
  createEmptyState,
  generateSimulationData,
} from '../data/seed.js';
import { ID } from '../i18n/id.js';
import {
  dateToKey,
  getDateKey,
  getDaysInMonth,
  getEarnedBadges,
  getMonthKey,
} from '../utils/calc.js';

const STORAGE_KEY = 'habit_tracker_produktif_v2';
const LEGACY_KEY = 'habit_tracker_produktif_v1';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function vibrateSoft(pattern = 12) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Abaikan jika tidak didukung
  }
}

function normalizeCategories(rawCats, defaultCats) {
  const list = Array.isArray(rawCats) && rawCats.length > 0 ? rawCats : defaultCats;
  return list.map((cat, idx) => ({
    id: cat?.id || `kat-${idx + 1}`,
    nama: String(cat?.nama ?? ''),
    deskripsi: String(cat?.deskripsi ?? ''),
    emoji: cat?.emoji || defaultCats[idx]?.emoji || '✨',
    warna: cat?.warna || defaultCats[idx]?.warna || CATEGORY_COLOR_OPTIONS[idx % CATEGORY_COLOR_OPTIONS.length],
  }));
}

function safeLoadState() {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(LEGACY_KEY);
    if (!raw) return createEmptyState({ includeDefaultHabits: true, onboardingSelesai: false });

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return createEmptyState({ includeDefaultHabits: true, onboardingSelesai: false });
    }

    const defaultSettings = createDefaultSettings();
    const tema =
      parsed.settings?.tema === 'terang' ||
      parsed.settings?.tema === 'gelap' ||
      parsed.settings?.tema === 'auto'
        ? parsed.settings.tema
        : 'auto';

    return {
      settings: {
        ...defaultSettings,
        ...(parsed.settings || {}),
        tema,
        kategori: normalizeCategories(parsed.settings?.kategori, defaultSettings.kategori),
      },
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      checks: parsed.checks && typeof parsed.checks === 'object' ? parsed.checks : {},
      monthOverrides:
        parsed.monthOverrides && typeof parsed.monthOverrides === 'object'
          ? parsed.monthOverrides
          : {},
      goals:
        Array.isArray(parsed.goals) && parsed.goals.length === 3
          ? parsed.goals
          : createEmptyState().goals,
      reflections:
        parsed.reflections && typeof parsed.reflections === 'object' ? parsed.reflections : {},
      meta: {
        ...createDefaultMeta(true),
        ...(parsed.meta || {}),
      },
    };
  } catch {
    return createEmptyState({ includeDefaultHabits: true, onboardingSelesai: false });
  }
}

function safeSaveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Abaikan error penyimpanan penuh / mode privat
  }
}

export function useHabitStore() {
  const [state, setState] = useState(safeLoadState);
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(() => dateToKey(new Date()));
  const [toast, setToast] = useState(null);
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  );

  const undoRef = useRef(null);
  const backupBannerDismissedRef = useRef(false);
  const [backupDismissed, setBackupDismissed] = useState(false);

  const showToast = useCallback((message, type = 'success', undoSnapshot = null) => {
    undoRef.current = undoSnapshot;
    setToast({
      id: Date.now(),
      message,
      type,
      canUndo: Boolean(undoSnapshot),
    });
  }, []);

  const handleUndo = useCallback(() => {
    if (undoRef.current) {
      setState(undoRef.current);
      undoRef.current = null;
      setToast({
        id: Date.now(),
        message: ID.toasts.undone,
        type: 'info',
        canUndo: false,
      });
    }
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const ms = toast.canUndo ? 5500 : 2800;
    const t = setTimeout(() => setToast(null), ms);
    return () => clearTimeout(t);
  }, [toast]);

  // Simpan otomatis ke perangkat
  useEffect(() => {
    safeSaveState(state);
  }, [state]);

  // Dengarkan preferensi tema perangkat
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return undefined;
    const handler = (e) => setSystemDark(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  const isDark =
    state.settings.tema === 'gelap' ||
    (state.settings.tema === 'auto' && systemDark);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  // Sinkronisasi lencana streak otomatis
  const earnedBadgesInfo = useMemo(
    () => getEarnedBadges(state.habits, state.checks, dateToKey(new Date())),
    [state.habits, state.checks],
  );

  // Pengingat lembut backup tiap 7 hari (jika pengguna sudah punya centang)
  const hasAnyChecks = useMemo(
    () => Object.keys(state.checks || {}).length > 0,
    [state.checks],
  );

  const shouldRemindBackup = useMemo(() => {
    if (backupDismissed || !hasAnyChecks || !state.meta.onboardingSelesai) return false;
    if (!state.meta.terakhirBackup) return true;
    const last = new Date(state.meta.terakhirBackup).getTime();
    if (Number.isNaN(last)) return true;
    return Date.now() - last >= SEVEN_DAYS_MS;
  }, [backupDismissed, hasAnyChecks, state.meta.onboardingSelesai, state.meta.terakhirBackup]);

  const dismissBackupReminder = useCallback(() => {
    backupBannerDismissedRef.current = true;
    setBackupDismissed(true);
  }, []);

  // --- CHECKS ---
  const setCheck = useCallback((year, monthIndex, day, habitId, value) => {
    const dateKey = getDateKey(year, monthIndex, day);
    if (value === 'done') vibrateSoft(14);
    setState((prev) => {
      const nextDay = { ...(prev.checks[dateKey] || {}) };
      if (value === undefined || value === null || value === '') delete nextDay[habitId];
      else nextDay[habitId] = value;

      const nextChecks = { ...prev.checks };
      if (Object.keys(nextDay).length === 0) delete nextChecks[dateKey];
      else nextChecks[dateKey] = nextDay;
      return { ...prev, checks: nextChecks };
    });
  }, []);

  const cycleCheckByDateKey = useCallback((dateKey, habitId) => {
    setState((prev) => {
      const current = prev.checks[dateKey]?.[habitId];
      const nextValue =
        current === undefined ? 'done' : current === 'done' ? 'missed' : undefined;

      if (nextValue === 'done') vibrateSoft(14);
      else if (nextValue === 'missed') vibrateSoft(8);

      const nextDay = { ...(prev.checks[dateKey] || {}) };
      if (nextValue === undefined) delete nextDay[habitId];
      else nextDay[habitId] = nextValue;

      const nextChecks = { ...prev.checks };
      if (Object.keys(nextDay).length === 0) delete nextChecks[dateKey];
      else nextChecks[dateKey] = nextDay;
      return { ...prev, checks: nextChecks };
    });
  }, []);

  const cycleCheck = useCallback(
    (year, monthIndex, day, habitId) => {
      cycleCheckByDateKey(getDateKey(year, monthIndex, day), habitId);
    },
    [cycleCheckByDateKey],
  );

  const clearMonthChecks = useCallback(
    (year, monthIndex) => {
      const daysInMonth = getDaysInMonth(year, monthIndex);
      setState((prev) => {
        const snapshot = prev;
        const nextChecks = { ...prev.checks };
        for (let d = 1; d <= daysInMonth; d += 1) {
          delete nextChecks[getDateKey(year, monthIndex, d)];
        }
        showToast(ID.toasts.monthCleared, 'info', snapshot);
        return { ...prev, checks: nextChecks };
      });
    },
    [showToast],
  );

  // --- MONTH OVERRIDES ---
  const setMonthHabitOverride = useCallback(
    (year, monthIndex, habitId, patch) => {
      const monthKey = getMonthKey(year, monthIndex);
      setState((prev) => {
        const nextOverrides = { ...prev.monthOverrides };
        const monthObj = { ...(nextOverrides[monthKey] || {}) };
        const current = { ...(monthObj[habitId] || {}) };
        if (patch.nama !== undefined) {
          current.nama = String(patch.nama).slice(0, MAX_HABIT_NAME_LENGTH);
        }
        if (patch.targetPerBulan !== undefined) {
          current.targetPerBulan = Math.max(0, Number(patch.targetPerBulan) || 0);
        }
        monthObj[habitId] = current;
        nextOverrides[monthKey] = monthObj;
        return { ...prev, monthOverrides: nextOverrides };
      });
      showToast(ID.toasts.saved);
    },
    [showToast],
  );

  const clearMonthHabitOverride = useCallback(
    (year, monthIndex, habitId) => {
      const monthKey = getMonthKey(year, monthIndex);
      setState((prev) => {
        const nextOverrides = { ...prev.monthOverrides };
        if (!nextOverrides[monthKey]) return prev;
        const monthObj = { ...nextOverrides[monthKey] };
        delete monthObj[habitId];
        if (Object.keys(monthObj).length === 0) delete nextOverrides[monthKey];
        else nextOverrides[monthKey] = monthObj;
        return { ...prev, monthOverrides: nextOverrides };
      });
      showToast(ID.toasts.saved, 'info');
    },
    [showToast],
  );

  // --- SETTINGS ---
  const updateSettings = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const updateCategory = useCallback((catId, patch) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        kategori: prev.settings.kategori.map((cat) =>
          cat.id === catId ? { ...cat, ...patch } : cat,
        ),
      },
    }));
  }, []);

  const addCategory = useCallback(
    (catInput = {}) => {
      setState((prev) => {
        const nextIdx = prev.settings.kategori.length;
        const newCat = {
          id: `kat-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          nama: String(catInput.nama || '').trim().slice(0, 40),
          deskripsi: String(catInput.deskripsi || '').trim().slice(0, 120),
          emoji: String(catInput.emoji || '✨').trim() || '✨',
          warna:
            catInput.warna ||
            CATEGORY_COLOR_OPTIONS[nextIdx % CATEGORY_COLOR_OPTIONS.length],
        };
        return {
          ...prev,
          settings: {
            ...prev.settings,
            kategori: [...prev.settings.kategori, newCat],
          },
        };
      });
      showToast('Kategori baru ditambahkan');
    },
    [showToast],
  );

  const deleteCategory = useCallback(
    (catId) => {
      setState((prev) => {
        const remaining = prev.settings.kategori.filter((c) => c.id !== catId);
        if (remaining.length === 0) return prev;
        const fallbackId = remaining[0].id;
        showToast('Kategori dihapus', 'info', prev);
        return {
          ...prev,
          settings: {
            ...prev.settings,
            kategori: remaining,
          },
          habits: prev.habits.map((h) =>
            h.kategoriId === catId ? { ...h, kategoriId: fallbackId } : h,
          ),
        };
      });
    },
    [showToast],
  );

  // --- MASTER HABITS ---
  const addHabit = useCallback(
    (habitInput) => {
      setState((prev) => {
        const newHabit = {
          id: `hab-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          kategoriId: habitInput.kategoriId || prev.settings.kategori[0]?.id || 'kat-1',
          nama: String(habitInput.nama || '').trim().slice(0, MAX_HABIT_NAME_LENGTH),
          targetPerBulan: Math.max(0, Number(habitInput.targetPerBulan) || 0),
          catatan: String(habitInput.catatan || '').trim(),
        };
        return { ...prev, habits: [...prev.habits, newHabit] };
      });
      showToast(ID.toasts.saved);
    },
    [showToast],
  );

  const updateHabit = useCallback((habitId, patch) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const next = { ...h, ...patch };
        if (patch.nama !== undefined) next.nama = String(patch.nama).slice(0, MAX_HABIT_NAME_LENGTH);
        if (patch.targetPerBulan !== undefined) {
          next.targetPerBulan = Math.max(0, Number(patch.targetPerBulan) || 0);
        }
        return next;
      }),
    }));
  }, []);

  const deleteHabit = useCallback(
    (habitId) => {
      setState((prev) => {
        showToast(ID.toasts.habitDeleted, 'info', prev);
        return {
          ...prev,
          habits: prev.habits.filter((h) => h.id !== habitId),
        };
      });
    },
    [showToast],
  );

  const moveHabit = useCallback((habitId, direction) => {
    setState((prev) => {
      const idx = prev.habits.findIndex((h) => h.id === habitId);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.habits.length) return prev;
      const next = [...prev.habits];
      const [item] = next.splice(idx, 1);
      next.splice(targetIdx, 0, item);
      return { ...prev, habits: next };
    });
  }, []);

  // --- GOALS & REFLECTIONS ---
  const updateGoal = useCallback((goalId, patch) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === goalId ? { ...g, ...patch } : g)),
    }));
  }, []);

  const updateReflection = useCallback((year, monthIndex, patch) => {
    const monthKey = getMonthKey(year, monthIndex);
    setState((prev) => ({
      ...prev,
      reflections: {
        ...prev.reflections,
        [monthKey]: {
          wins: '',
          hambatan: '',
          rencana: '',
          rating: 0,
          ...(prev.reflections[monthKey] || {}),
          ...patch,
        },
      },
    }));
  }, []);

  // --- ONBOARDING ---
  const completeOnboarding = useCallback((useTemplate = true) => {
    setState((prev) => {
      const fresh = createEmptyState({
        includeDefaultHabits: useTemplate,
        onboardingSelesai: true,
      });
      return {
        ...prev,
        habits: useTemplate ? fresh.habits : [],
        meta: {
          ...prev.meta,
          onboardingSelesai: true,
        },
      };
    });
  }, []);

  const reopenOnboarding = useCallback(() => {
    setState((prev) => ({
      ...prev,
      meta: { ...prev.meta, onboardingSelesai: false },
    }));
  }, []);

  // --- SIMULASI / RESET / BACKUP ---
  const loadSimulation = useCallback(() => {
    setState((prev) => {
      const year = prev.settings.tahun || 2026;
      const habitsToUse =
        prev.habits.length > 0 ? prev.habits : createEmptyState().habits;
      const sim = generateSimulationData(year, habitsToUse);
      return {
        ...prev,
        habits: habitsToUse,
        checks: sim.checks,
        reflections: sim.reflections,
        goals: sim.goals,
      };
    });
    setSelectedMonth(1); // Februari terlihat jelas di dashboard
    showToast(ID.toasts.sampleLoaded);
  }, [showToast]);

  const resetAllData = useCallback(() => {
    setState((prev) => {
      showToast(ID.toasts.allDeleted, 'info', prev);
      return createEmptyState({ includeDefaultHabits: true, onboardingSelesai: true });
    });
    setSelectedMonth(new Date().getMonth());
    setSelectedDateKey(dateToKey(new Date()));
  }, [showToast]);

  const exportBackup = useCallback(() => {
    try {
      const nowIso = new Date().toISOString();
      const nextState = {
        ...state,
        meta: { ...state.meta, terakhirBackup: nowIso },
      };
      const payload = JSON.stringify(
        { exportedAt: nowIso, version: 2, data: nextState },
        null,
        2,
      );
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cadangan-kebiasaan-${state.settings.tahun}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setState(nextState);
      setBackupDismissed(true);
      showToast(ID.toasts.backupSaved);
    } catch {
      showToast('Gagal menyimpan file cadangan. Coba lagi.', 'error');
    }
  }, [state, showToast]);

  const importBackup = useCallback(
    (file) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const incoming = parsed?.data ? parsed.data : parsed;
          if (!incoming || !incoming.settings || !Array.isArray(incoming.habits)) {
            showToast(ID.toasts.backupInvalid, 'error');
            return;
          }
          const defaultSettings = createDefaultSettings();
          setState({
            settings: {
              ...defaultSettings,
              ...incoming.settings,
              kategori: normalizeCategories(
                incoming.settings.kategori,
                defaultSettings.kategori,
              ),
            },
            habits: incoming.habits,
            checks: incoming.checks && typeof incoming.checks === 'object' ? incoming.checks : {},
            monthOverrides:
              incoming.monthOverrides && typeof incoming.monthOverrides === 'object'
                ? incoming.monthOverrides
                : {},
            goals:
              Array.isArray(incoming.goals) && incoming.goals.length === 3
                ? incoming.goals
                : createEmptyState().goals,
            reflections:
              incoming.reflections && typeof incoming.reflections === 'object'
                ? incoming.reflections
                : {},
            meta: {
              ...createDefaultMeta(true),
              ...(incoming.meta || {}),
              onboardingSelesai: true,
            },
          });
          showToast(ID.toasts.backupRestored);
        } catch {
          showToast(ID.toasts.backupInvalid, 'error');
        }
      };
      reader.readAsText(file);
    },
    [showToast],
  );

  return {
    state,
    isDark,
    selectedMonth,
    setSelectedMonth,
    selectedDateKey,
    setSelectedDateKey,
    earnedBadgesInfo,
    shouldRemindBackup,
    dismissBackupReminder,
    toast,
    dismissToast: () => setToast(null),
    handleUndo,
    showToast,
    setCheck,
    cycleCheck,
    cycleCheckByDateKey,
    clearMonthChecks,
    setMonthHabitOverride,
    clearMonthHabitOverride,
    updateSettings,
    updateCategory,
    addCategory,
    deleteCategory,
    addHabit,
    updateHabit,
    deleteHabit,
    moveHabit,
    updateGoal,
    updateReflection,
    completeOnboarding,
    reopenOnboarding,
    loadSimulation,
    resetAllData,
    exportBackup,
    importBackup,
  };
}
