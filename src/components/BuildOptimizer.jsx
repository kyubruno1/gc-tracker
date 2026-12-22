import { useMemo, useState } from 'react';
import { ALL_EQUIPMENT_SLOTS } from '../constants/equipmentCatalog';
import { RUNE_SET_MAP, RUNE_SHAPES, formatRuneStatValue, getRuneStatMeta } from '../constants/runeCatalog';
import { findStonePropertyById, inferEquipmentRarity, EQUIPMENT_PROPERTY_MAP, formatEquipStatValue } from '../constants/equipmentSystem';
import { optimizeBuild } from '../utils/buildOptimizer';

const fmt = n => (n || 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
const signed = n => (n > 0 ? '+' : '') + fmt(n);
const metrics = [
  ['totalAttack', 'AT'], ['critChance', 'Acerto Crítico', '%'], ['critDamage', 'Dano Crítico', '%'],
  ['attack', 'Ataque'], ['specialAttack', 'Ataque Especial'], ['backAttackDmg', 'Dano nas Costas', '%'],
  ['mpRecovery', 'Recuperação de MP', '%'],
];

const goals = {
  current: ['BiS atual', 'Mantém as peças e pedras. Busca cartas e propriedades com valores ancestrais máximos, podendo manter o crítico atual para reduzir excesso.'],
  absolute: ['BiS absoluto', 'Estima o potencial com os conjuntos e itens do catálogo, pedras, propriedades máximas e cartas. Compara conjuntos e depois trocas individuais. Título e mascote permanecem iguais.'],
  realistic: ['BiS realista', 'Mantém os valores ancestrais dos atributos preservados. Trocas usam a mesma posição na faixa de valores. Espaços vazios usam o mínimo. As cartas vêm do catálogo.'],
};

function describe(item, field, slot) {
  if (!item) return 'Vazio';
  if (field === 'item') return item.name;
  if (field === 'stone') {
    if (!item.stone) return 'Sem pedra';
    const prop = findStonePropertyById(slot, inferEquipmentRarity(item), item.stone.propertyId);
    return 'Pedra +' + item.stone.level + (prop ? ' · ' + prop.label : '');
  }
  if (field === 'runeItems') {
    if (!item.primaryStat) return item.name || 'Runa';
    const stats = [item.primaryStat, ...(item.secondaryStats || [])].filter(s => s?.key);
    return [RUNE_SET_MAP[item.setId]?.name, item.tier + ' +' + item.level,
      ...stats.map(s => (getRuneStatMeta(s.key)?.label || s.key) + ' ' + formatRuneStatValue(s.key, s.value))].join(' · ');
  }
  const values = (item[field] || []).filter(Boolean).map(entry => field === 'cards'
    ? entry.name
    : (EQUIPMENT_PROPERTY_MAP[entry.key]?.label || entry.key) + ' ' + formatEquipStatValue(entry.key, entry.value));
  const counts = new Map();
  for (const name of values) counts.set(name, (counts.get(name) || 0) + 1);
  return [...counts].map(([name, n]) => n > 1 ? n + '× ' + name : name).join(' · ') || 'Nenhum';
}

export function BuildOptimizer({ prefs, character, charState, accountCollections, charactersState,
  strict, setStrict, onApply, simulating, onSimulateUpgrade }) {
  const [objective, setObjective] = useState('current');
  const [visuals, setVisuals] = useState(true);
  const [runes, setRunes] = useState(true);
  const absolute = objective === 'absolute';
  const [locked, setLocked] = useState([]);
  const [cards, setCards] = useState(true);
  const [properties, setProperties] = useState(true);
  const slots = ALL_EQUIPMENT_SLOTS.filter(s => absolute || charState.equipment[s.key]);
  const result = useMemo(() => optimizeBuild({
    charState, character, charactersState, accountCollections, prefs, strict, locked, cards, properties, objective, visuals, runes,
  }), [charState, character, charactersState, accountCollections, prefs, strict, locked, cards, properties, objective, visuals, runes]);
  const { before, after, changes, critLimit, blocked } = result;
  const toggle = key => setLocked(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  const disabled = blocked || !changes.length;
  const excess = value => fmt(Math.max(0, value - critLimit));

  return <>
    <div className="min-h-0 overflow-y-auto space-y-4 p-4 text-xs text-zinc-300">
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-zinc-950 p-1">
        {Object.entries(goals).map(([key, [name]]) => <button key={key} aria-pressed={objective === key}
          className="rounded-lg px-1 py-2 font-bold text-zinc-400 aria-pressed:bg-emerald-900 aria-pressed:text-emerald-100"
          onClick={() => setObjective(key)}>{name}</button>)}
      </div>
      <p>{goals[objective][1]} Dano nas Costas tem prioridade sobre Recuperação de MP.</p>
      <fieldset className="grid gap-2 sm:grid-cols-2">
        <legend className="mb-2 font-semibold text-white">Acerto Crítico · meta de {fmt(critLimit)}%</legend>
        {['A · Aceitar excesso', 'B · Limite rígido'].map((name, i) =>
          <label key={name} className="cursor-pointer rounded-xl border border-zinc-700 p-3 has-checked:border-emerald-400 has-checked:bg-emerald-500/10">
            <input type="radio" name="critMode" checked={strict === Boolean(i)} onChange={() => setStrict(Boolean(i))} />
            <strong className="ml-2">{name}</strong>
            <span className="mt-1 block">{i ? 'Fica abaixo da meta se a próxima opção ultrapassá-la.' : 'Pode passar da meta para alcançá-la. Prefere o menor excesso.'}</span>
          </label>)}
      </fieldset>
      <div className="flex flex-wrap gap-4">
        {absolute ? <>
          <label><input type="checkbox" checked={visuals} onChange={e => setVisuals(e.target.checked)} /> Visuais</label>
          <label><input type="checkbox" checked={runes} onChange={e => setRunes(e.target.checked)} /> Runas T5 +10 · 3 Destruição e 2 Raiva</label>
        </> : <>
        <label><input type="checkbox" checked={properties} onChange={e => setProperties(e.target.checked)} /> Propriedades BiS</label>
        <label><input type="checkbox" checked={cards} onChange={e => setCards(e.target.checked)} /> Cartas</label>
        </>}
      </div>
      {slots.length > 0 && <fieldset>
        <legend className="mb-2 font-semibold text-white">Peças incluídas · desmarque para bloquear e recalcular</legend>
        <div className="flex flex-wrap gap-2">
          <button className="text-sky-300" onClick={() => setLocked(locked.length ? [] : ALL_EQUIPMENT_SLOTS.map(s => s.key))}>
            {locked.length ? 'Incluir todas' : 'Bloquear todas'}
          </button>
          {slots.map(({ key, label }) => <label key={key} className="cursor-pointer rounded bg-zinc-800 px-2 py-1">
            <input type="checkbox" checked={!locked.includes(key)} onChange={() => toggle(key)} /> {label}
          </label>)}
        </div>
      </fieldset>}
      <table className="w-full text-right tabular-nums">
        <thead className="text-zinc-400"><tr><th className="text-left">Atributo</th><th>Atual</th><th>Proposto</th><th>Variação</th></tr></thead>
        <tbody>{metrics.map(([key, label, unit = '']) => {
          const delta = (after[key] || 0) - (before[key] || 0);
          return <tr key={key} className="border-t border-zinc-800">
            <td className="py-1 text-left">{label}</td><td>{fmt(before[key])}{unit}</td><td>{fmt(after[key])}{unit}</td>
            <td className={delta > 0 ? 'text-emerald-300' : delta < 0 ? 'text-amber-300' : ''}>{signed(delta)}{unit}</td>
          </tr>;
        })}</tbody>
      </table>
      <p className="text-amber-200">Crítico excedente · {excess(before.critChance)} → {excess(after.critChance)} pontos percentuais</p>
      {!blocked && after.totalAttack < before.totalAttack && <p role="alert" className="text-amber-300">A seleção reduz o AT. Confira as trocas no simulador antes de aplicar.</p>}
      {blocked ? <p role="alert">Os atributos preservados já ultrapassam o limite. Libere outras peças, cartas ou propriedades para tentar novamente.</p>
        : !slots.length ? <p>Equipe uma peça para começar.</p>
        : !changes.length ? <p>Nenhuma alteração para a seleção atual.</p>
        : <p>O ganho de AT por peça considera as mudanças anteriores na lista.</p>}
      {!blocked && changes.map(({ key, label, item, delta, fields, entries }) =>
        <article key={key} className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
          <div className="flex flex-wrap justify-between gap-1">
            <strong className="text-white">{label}{item && ' · ' + item.name}</strong>
            <span>{signed(delta)} AT</span>
            {item && <button className="text-sky-300" onClick={() => toggle(key)}>Bloquear {label}</button>}
          </div>
          {entries?.map(([slot, entry]) => <div key={slot}>
            <strong>{key === 'runeItems' ? RUNE_SHAPES[slot].label : slot}</strong>
            <p className="text-zinc-400">{describe(charState[key]?.[slot], key === 'visual' ? 'item' : key, slot)}</p>
            <p className="text-emerald-200">→ {describe(entry, key === 'visual' ? 'item' : key, slot)}</p>
          </div>)}
          {fields?.map(field => <div key={field}>
            <p className="text-zinc-400">{describe(charState.equipment[key], field, key)}</p>
            <p className="text-emerald-200">→ {describe(item, field, key)}</p>
          </div>)}
        </article>)}
    </div>
    <div className="flex flex-wrap justify-end gap-2 border-t border-zinc-800 p-3 text-xs font-semibold">
      <button className="rounded-lg bg-fuchsia-950 p-2 text-fuchsia-200 disabled:opacity-40" disabled={disabled}
        onClick={() => onSimulateUpgrade(result)}>Testar no Simulador</button>
      <button className="rounded-lg bg-emerald-700 p-2 text-white disabled:opacity-40" disabled={disabled}
        onClick={() => {
          if (simulating || window.confirm('Aplicar as alterações em ' + changes.length + ' grupo(s) de ' + character.name + '?')) onApply(result);
        }}>{simulating ? 'Aplicar à simulação' : 'Aplicar à build'} ({changes.length})</button>
    </div>
  </>;
}
