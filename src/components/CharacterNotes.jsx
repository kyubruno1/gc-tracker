import { useState } from 'react';

export function CharacterNotes({ value, onSave }) {
  const [draft, setDraft] = useState(null);
  return <details className="rounded-xl border border-zinc-800 bg-[#0d1320] px-4 py-2 text-xs text-zinc-300">
    <summary className="cursor-pointer font-semibold">Notas do personagem{value ? ' •' : ''}</summary>
    <textarea aria-label="Notas do personagem" rows={3} maxLength={2000} value={draft ?? value}
      className="my-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3"
      placeholder="Metas, cartas que faltam, próximos upgrades…"
      onChange={e => setDraft(e.target.value)}
      onBlur={() => { if (draft !== null && draft !== value) onSave(draft); setDraft(null); }} />
    <p>Salvas ao sair do campo. As notas ficam fora das imagens e dos códigos de build.</p>
  </details>;
}
