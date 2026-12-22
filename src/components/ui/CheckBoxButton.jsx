import React from 'react';

export function CheckBoxButton({ checked, onChange, disabled = false, title = '', compact = false }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      title={title}
      aria-pressed={checked}
      data-check={checked}
      className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} rounded-md border flex items-center justify-center transition-all select-none mx-auto ${
        disabled
          ? 'opacity-40 cursor-not-allowed bg-zinc-900/60 border-zinc-800'
          : checked
          ? 'bg-emerald-500 border-emerald-400 text-zinc-950 shadow-sm shadow-emerald-500/20 hover:bg-emerald-400'
          : 'bg-zinc-950 border-zinc-700/80 text-transparent hover:border-zinc-500 hover:bg-zinc-900'
      }`}
    >
      <svg className="w-3.5 h-3.5 stroke-[3]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    </button>
  );
}
