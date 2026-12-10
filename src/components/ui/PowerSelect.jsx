import React from 'react';
import { LEGACY_POWER_RANGE_MAP, POWER_RANGES } from '../../constants/characters';

export function PowerSelect({ value, onChange }) {
  const resolvedValue = LEGACY_POWER_RANGE_MAP[value] || value;
  const selected =
    POWER_RANGES.find((pr) => pr.id === resolvedValue) || POWER_RANGES[0];

  const getTierBadge = (minK) => {
    if (minK >= 1500) return { tag: 'END', cls: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/40' };
    if (minK >= 1000) return { tag: '1M+', cls: 'bg-purple-500/20 text-purple-200 border-purple-400/40' };
    if (minK >= 800) return { tag: '3F·V4', cls: 'bg-sky-500/20 text-sky-200 border-sky-400/40' };
    if (minK >= 550) return { tag: '3F·V1-2', cls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40' };
    if (minK >= 350) return { tag: '2F·V1-3', cls: 'bg-amber-500/20 text-amber-200 border-amber-400/40' };
    return { tag: 'BASE', cls: 'bg-zinc-800 text-zinc-400 border-zinc-700/70' };
  };

  const tier = getTierBadge(selected.minK);

  return (
    <div
      style={{ borderColor: `${selected.dotColor}88` }}
      title={`${selected.label} • Patamar ${tier.tag}`}
      className="inline-flex items-center gap-1.5 bg-zinc-950 border hover:brightness-110 rounded-lg px-2 py-1 focus-within:ring-2 focus-within:ring-indigo-500/60 transition-all"
    >
      <span
        className="w-3 h-3 rounded-full shrink-0 border border-black/40 shadow-xs"
        style={{ backgroundColor: selected.dotColor }}
        aria-hidden="true"
      />
      <span
        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border leading-none shrink-0 ${tier.cls}`}
      >
        {tier.tag}
      </span>
      <select
        value={selected.id}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-xs font-semibold font-mono text-zinc-100 focus:outline-none cursor-pointer pr-0.5"
      >
        {POWER_RANGES.map((pr) => (
          <option key={pr.id} value={pr.id} className="bg-zinc-950 text-zinc-100">
            {pr.label}
          </option>
        ))}
      </select>
    </div>
  );
}
