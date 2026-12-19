import React, { useState } from 'react';
import { Info } from 'lucide-react';

export function InfoTip({ text, label = 'Penjelasan' }) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 180)}
        className="p-1 rounded-full text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition min-w-[28px] min-h-[28px] flex items-center justify-center"
        aria-label={label}
      >
        <Info className="h-3.5 w-3.5" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute z-40 bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs leading-relaxed p-3 shadow-xl border border-slate-700 pointer-events-none"
        >
          {text}
        </span>
      )}
    </span>
  );
}
