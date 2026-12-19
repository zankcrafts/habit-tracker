import React from 'react';
import { CheckCircle2, Info, AlertCircle, RotateCcw, X } from 'lucide-react';
import { ID } from '../i18n/id.js';

export function Toast({ toast, onDismiss, onUndo }) {
  if (!toast) return null;

  const styles = {
    success: 'bg-teal-900 text-teal-50 border-teal-700',
    info: 'bg-slate-900 text-slate-50 border-slate-700 dark:bg-slate-800',
    error: 'bg-rose-900 text-rose-50 border-rose-700',
  };

  const Icon =
    toast.type === 'error' ? AlertCircle : toast.type === 'info' ? Info : CheckCircle2;

  return (
    <div className="fixed bottom-24 lg:bottom-6 inset-x-4 sm:left-auto sm:right-6 z-50 flex justify-center sm:justify-end pointer-events-none">
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-2xl text-sm font-medium max-w-md w-full sm:w-auto ${
          styles[toast.type] || styles.success
        }`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="flex-1">{toast.message}</span>
        {toast.canUndo && onUndo && (
          <button
            type="button"
            onClick={onUndo}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold transition min-h-[32px]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{ID.common.urungkan}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          className="p-1 opacity-75 hover:opacity-100 transition"
          aria-label={ID.common.tutup}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
