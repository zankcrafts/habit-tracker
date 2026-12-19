import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { ID } from '../i18n/id.js';

export function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const steps = ID.onboarding.steps;
  const current = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 text-center animate-fade-slide">
        {/* Tombol Lewati */}
        <div className="flex justify-end mb-2">
          <button
            type="button"
            onClick={() => onComplete(true)}
            className="text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 min-h-[44px] px-3"
          >
            {ID.common.lewati}
          </button>
        </div>

        {/* Ilustrasi Emoji */}
        <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-teal-100 to-violet-100 dark:from-teal-950/80 dark:to-violet-950/80 flex items-center justify-center text-5xl shadow-inner mb-6">
          <span aria-hidden="true">{current.emoji}</span>
        </div>

        <h2
          id="onboarding-title"
          className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight"
        >
          {current.title}
        </h2>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {current.desc}
        </p>

        {/* Indikator titik */}
        <div className="flex items-center justify-center gap-2 mt-6 mb-7">
          {steps.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStep(idx)}
              className={`h-2.5 rounded-full transition-all ${
                idx === step
                  ? 'w-8 bg-teal-600'
                  : 'w-2.5 bg-slate-300 dark:bg-slate-700'
              }`}
              aria-label={`Langkah ${idx + 1}`}
            />
          ))}
        </div>

        {!isLast ? (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-base shadow-md transition"
          >
            <span>{ID.common.lanjut}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        ) : (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onComplete(true)}
              className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm sm:text-base shadow-md transition px-4"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{ID.onboarding.useTemplate}</span>
            </button>
            <button
              type="button"
              onClick={() => onComplete(false)}
              className="w-full min-h-[46px] inline-flex items-center justify-center rounded-2xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-sm transition"
            >
              {ID.onboarding.startEmpty}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const COACHMARKS = [
  {
    title: '1. Kartu kebiasaan',
    desc: 'Ketuk satu kali untuk menandai selesai. Mudah dijangkau jempol kapan saja!',
  },
  {
    title: '2. Tab Dashboard',
    desc: 'Lihat grafik perkembangan, rekor harian, dan lencana beruntun yang kamu raih.',
  },
  {
    title: '3. Tombol Pengaturan',
    desc: 'Ubah daftar kebiasaan, kategori, tema, dan jangan lupa simpan file cadangan di sini.',
  },
];

export function CoachmarkBanner({ step, onNext, onSkip }) {
  if (step === null || step === undefined || step >= COACHMARKS.length) return null;
  const info = COACHMARKS[step];

  return (
    <div className="fixed bottom-24 lg:bottom-8 inset-x-4 flex justify-center z-[70] pointer-events-none">
      <div className="pointer-events-auto w-full max-w-sm rounded-2xl bg-slate-900 text-white border border-teal-500/60 shadow-2xl p-4 space-y-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-400">
            Tur singkat ({step + 1}/3)
          </p>
          <h3 className="text-base font-bold mt-0.5">{info.title}</h3>
          <p className="text-sm text-slate-300 mt-1">{info.desc}</p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onSkip}
            className="min-h-[40px] px-3 text-xs font-semibold text-slate-400 hover:text-white"
          >
            {ID.common.lewati}
          </button>
          <button
            type="button"
            onClick={onNext}
            className="min-h-[40px] px-4 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold transition"
          >
            {step === COACHMARKS.length - 1 ? 'Mengerti!' : ID.common.lanjut}
          </button>
        </div>
      </div>
    </div>
  );
}
