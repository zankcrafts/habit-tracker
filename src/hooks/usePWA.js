import { useCallback, useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

export function usePWA() {
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError() {
      // Abaikan diam-diam agar aplikasi tetap berjalan mulus
    },
  });

  useEffect(() => {
    // Deteksi apakah sudah berjalan standalone (terpasang)
    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator?.standalone === true;
    setIsStandalone(Boolean(standalone));

    // Deteksi iOS / iPadOS Safari
    const ua = window.navigator?.userAgent || '';
    const ios =
      /iPad|iPhone|iPod/.test(ua) ||
      (window.navigator?.platform === 'MacIntel' && window.navigator?.maxTouchPoints > 1);
    setIsIOS(ios);

    // Minta penyimpanan persisten agar data tidak mudah terhapus browser
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      navigator.storage.persist().catch(() => {
        // Abaikan jika browser menolak
      });
    }

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const handleInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return false;
    deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice.catch(() => ({ outcome: 'dismissed' }));
    setDeferredPrompt(null);
    return result?.outcome === 'accepted';
  }, [deferredPrompt]);

  return {
    isOffline,
    isStandalone,
    isIOS,
    canInstall: Boolean(deferredPrompt) && !isStandalone,
    promptInstall,
    needRefresh,
    dismissRefresh: () => setNeedRefresh(false),
    updateApp: () => updateServiceWorker(true),
  };
}
