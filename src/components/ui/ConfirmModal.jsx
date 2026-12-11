import React from 'react';

export function ConfirmModal({
  open,
  title,
  titleClass = 'text-amber-200',
  confirmLabel,
  confirmClass = 'bg-amber-500 hover:bg-amber-400 text-zinc-950',
  onCancel,
  onConfirm,
  children,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#111827] text-zinc-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 bg-[#0d1320]">
          <h3 className={`text-base font-bold ${titleClass}`}>{title}</h3>
          <button
            type="button"
            onClick={onCancel}
            className="text-zinc-400 hover:text-white px-2 py-1 rounded-lg hover:bg-zinc-800 text-sm font-bold"
          >
            ✕
          </button>
        </div>
        <div className="p-5 text-xs sm:text-sm text-zinc-300 space-y-2">{children}</div>
        <div className="px-5 py-3.5 border-t border-zinc-800 bg-[#0d1320] flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${confirmClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
