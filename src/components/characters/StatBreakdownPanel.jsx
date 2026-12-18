import React, { useState } from 'react';
import { STAT_BREAKDOWN_SOURCES } from '../../utils/calculations';

export function StatBreakdownPanel({
  statKey,
  statLabel,
  isPercent,
  totalValue,
  sources,
  sourceDetails,
  onClose,
}) {
  const [expanded, setExpanded] = useState({});

  if (!statKey) return null;

  const fmt = (v) =>
    isPercent
      ? `${(Number(v) || 0).toFixed(2)}%`
      : Math.round(Number(v) || 0).toLocaleString('pt-BR');

  const entries = STAT_BREAKDOWN_SOURCES.map((src) => ({
    ...src,
    value: Number(sources?.[src.id]?.[statKey]) || 0,
    details: (sourceDetails?.[src.id]?.[statKey] || [])
      .filter((d) => Math.abs(Number(d.value) || 0) > 0.0001)
      .sort((a, b) => b.value - a.value),
  }))
    .filter((e) => Math.abs(e.value) > 0.0001)
    .sort((a, b) => b.value - a.value);

  const absTotal = entries.reduce((sum, e) => sum + Math.abs(e.value), 0);

  const toggleSource = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="rounded-xl border border-indigo-500/45 bg-[#0a1020] p-3.5 space-y-2.5 shadow-lg shadow-black/40">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
            Raio-X:
          </span>
          <span className="text-sm font-bold text-white truncate">{statLabel}</span>
          <span className="text-sm font-mono font-black text-amber-300 shrink-0">
            {fmt(totalValue)}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar Raio-X do atributo"
          className="px-2 py-0.5 rounded-md text-xs font-bold text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
        >
          ✕
        </button>
      </div>

      {entries.length === 0 ? (
        <div className="text-xs text-zinc-500 py-1">
          Nenhum bônus ativo contribuindo para este atributo.
        </div>
      ) : (
        <div className="space-y-1.5">
          {entries.map((entry) => {
            const share =
              absTotal > 0 ? Math.min(100, (Math.abs(entry.value) / absTotal) * 100) : 0;
            const hasDetails = entry.details.length > 0;
            const isOpen = Boolean(expanded[entry.id]);

            return (
              <div key={entry.id} className="space-y-1">
                <button
                  type="button"
                  disabled={!hasDetails}
                  onClick={() => hasDetails && toggleSource(entry.id)}
                  className={`w-full text-left space-y-1 rounded-lg px-1.5 py-1 -mx-1.5 transition-colors ${
                    hasDetails ? 'hover:bg-zinc-900/80 cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`font-medium truncate flex items-center gap-1.5 ${entry.textClass}`}>
                      {hasDetails && (
                        <span className="text-[10px] text-zinc-400 w-3 inline-block shrink-0">
                          {isOpen ? '▼' : '▶'}
                        </span>
                      )}
                      <span className="truncate">{entry.label}</span>
                      {hasDetails && (
                        <span className="text-[10px] font-mono text-zinc-500 shrink-0">
                          ({entry.details.length})
                        </span>
                      )}
                    </span>
                    <div className="flex items-center gap-2 shrink-0 font-mono">
                      <span className="text-[11px] text-zinc-500">{share.toFixed(1)}%</span>
                      <span className="font-bold text-zinc-100">
                        {entry.value > 0 ? '+' : ''}
                        {fmt(entry.value)}
                      </span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-zinc-900 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${entry.barClass} transition-all`}
                      style={{ width: `${Math.max(2, share)}%` }}
                    />
                  </div>
                </button>

                {hasDetails && isOpen && (
                  <div className="ml-4 pl-2.5 border-l border-zinc-800 space-y-1 py-1">
                    {entry.details.map((item, idx) => (
                      <div
                        key={`${entry.id}-${idx}-${item.label}`}
                        className="flex items-center justify-between gap-2 text-[11px] text-zinc-300"
                      >
                        <span className="truncate">{item.label}</span>
                        <span className="font-mono font-semibold text-zinc-200 shrink-0">
                          {item.value > 0 ? '+' : ''}
                          {fmt(item.value)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
