import React from 'react';

export function ProgressBadge({ done, total, compact = false }) {
  const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
  const complete = done === total && total > 0;

  return (
    <div className="inline-flex flex-col items-center gap-1 min-w-[66px]">
      <span
        className={`px-2 py-0.5 rounded-md border font-mono text-[11px] font-medium leading-tight ${
          complete
            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
            : 'bg-zinc-900 text-zinc-300 border-zinc-800'
        }`}
      >
        {done}/{total}
      </span>
      {!compact && (
        <div className="w-14 h-1 rounded-full bg-zinc-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              complete ? 'bg-emerald-400' : 'bg-indigo-400'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
}
