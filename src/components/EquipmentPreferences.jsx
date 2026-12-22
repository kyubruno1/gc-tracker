import { useState } from 'react';
import {
  equipmentPreferences, DEFAULT_EQUIPMENT_PREFS, EQUIPMENT_PROPERTY_DEFS, EQUIPMENT_PROPERTY_MAP, ROLL_LABELS,
} from '../constants/equipmentSystem';

export function EquipmentPreferences({ prefs = DEFAULT_EQUIPMENT_PREFS, onChange }) {
  const [draft, setDraft] = useState(null);
  const update = patch => onChange(equipmentPreferences({ ...prefs, ...patch }));
  const move = (index, offset) => {
    const priority = [...prefs.priority];
    const target = index + offset;
    [priority[index], priority[target]] = [priority[target], priority[index]];
    update({ priority });
  };
  const extras = EQUIPMENT_PROPERTY_DEFS.filter(p => !prefs.priority.includes(p.key));
  return (
    <section className="rounded-2xl border border-zinc-800 bg-[#111827] p-5 space-y-4 text-sm text-zinc-200">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-white">Preferências de equipamentos</h2>
        <button type="button" className="text-xs text-indigo-300 hover:underline"
          onClick={() => { setDraft(null); onChange(DEFAULT_EQUIPMENT_PREFS); }}>
          Restaurar padrões
        </button>
      </div>
      <div>
        <h3 className="font-semibold">Ordem de prioridade BiS</h3>
        <p className="mt-1 text-xs text-zinc-400">
          Dano nas Costas sempre vem antes de Recuperação de MP. A estrela segue a ordem escolhida. Para substituir as propriedades dos itens, use Ações em Lote na ficha do personagem.
          Cada item recebe as primeiras propriedades compatíveis com sua grade.
        </p>
      </div>
      <ol className="divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-950/40">
        {prefs.priority.map((key, i) => {
          const label = EQUIPMENT_PROPERTY_MAP[key].label;
          return (
            <li key={key} className="flex items-center gap-1 px-2 py-1">
              <span className="w-6 shrink-0 text-center font-mono text-indigo-300">{i + 1}</span>
              <span className="flex-1 text-xs font-semibold">{label}</span>
              {!DEFAULT_EQUIPMENT_PREFS.priority.includes(key) && (
                <button type="button" aria-label={'Remover ' + label} className="size-8 text-rose-300"
                  onClick={() => update({ priority: prefs.priority.filter(k => k !== key) })}>×</button>
              )}
              {[-1, 1].map(offset => (
                <button key={offset} type="button" aria-label={(offset < 0 ? 'Subir ' : 'Descer ') + label}
                  className="size-8 rounded-lg border border-zinc-700 hover:bg-indigo-500/20 disabled:opacity-25"
                  disabled={i + offset < 0 || i + offset >= prefs.priority.length}
                  onClick={() => move(i, offset)}>{offset < 0 ? '↑' : '↓'}</button>
              ))}
            </li>
          );
        })}
      </ol>
      {extras.length > 0 && (
        <select aria-label="Adicionar propriedade à prioridade BiS" value=""
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 p-2 text-xs"
          onChange={e => update({ priority: [e.target.value, ...prefs.priority] })}>
          <option value="" disabled>+ Adicionar propriedade ao topo</option>
          {extras.map(p => <option key={p.key} value={p.key}>{p.label}</option>)}
        </select>
      )}
      <fieldset>
        <legend className="mb-2 font-semibold">Valor ancestral ao aplicar BiS em lote</legend>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(ROLL_LABELS).map(([key, label]) => (
            <button type="button" key={key} aria-pressed={prefs.roll === key} onClick={() => update({ roll: key })}
              className="rounded-lg border border-zinc-700 py-2 text-xs aria-pressed:border-indigo-400 aria-pressed:bg-indigo-500/20">
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-2 sm:grid-cols-2">
        {[['bisColor', 'BiS da grade'], ['completeColor', 'Outras 5 propriedades']].map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 rounded-lg bg-zinc-950/50 p-2 text-xs">
            <span aria-hidden="true" className="text-lg" style={{ color: prefs[key] }}>★</span>
            {label}
            <input type="color" value={prefs[key]} className="ml-auto size-8 cursor-pointer bg-transparent"
              onChange={e => update({ [key]: e.target.value })} />
          </label>
        ))}
      </div>
      <label className="flex items-center gap-2 font-semibold">
        Limite de Acerto Crítico (%)
        <input type="number" max="120" min="0.01" step="0.01" value={draft ?? prefs.critLimit}
          className="ml-auto w-24 rounded-lg border border-zinc-700 bg-zinc-950 p-2"
          onChange={e => {
            setDraft(e.target.value);
            if (e.target.validity.valid && e.target.valueAsNumber > 0) update({ critLimit: e.target.valueAsNumber });
          }}
          onBlur={() => setDraft(null)} />
      </label>
      <p className="text-xs text-zinc-400">Até 120%. Orienta os alertas e as sugestões de cartas e propriedades. A fórmula do Ataque Total continua a mesma.</p>
    </section>
  );
}
