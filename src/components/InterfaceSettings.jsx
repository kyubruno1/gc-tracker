import { useMemo, useState } from 'react';
import { APPEARANCE, CARDS, DASHBOARD, DENSITIES, PRESETS, ROSTER, ROUTES, THEMES } from '../utils/interface';
import { currentAttack } from '../utils/attackHistory';
import { CharacterAvatar } from './ui/CharacterAvatar';

const box = 'rounded-2xl border border-zinc-800 bg-[#111827] p-4 sm:p-5 space-y-4 text-sm text-zinc-200';
const button = 'rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs font-medium hover:border-indigo-400 aria-pressed:border-indigo-400 aria-pressed:bg-indigo-500/20 disabled:opacity-30';
const field = 'min-w-0 rounded-lg border border-zinc-700 bg-zinc-950 p-2 text-sm';
const art = { avatar: 'Avatar', art: 'Corpo inteiro' };

function Heading({ title, reset }) {
  return <div className="flex flex-wrap items-center justify-between gap-2">
    <h2 className="text-base font-bold text-white">{title}</h2>
    <button type="button" className="text-xs text-indigo-200 hover:underline" onClick={reset}>Restaurar padrões</button>
  </div>;
}

export function Appearance({ prefs, update }) {
  const [hex, setHex] = useState(null);
  const select = (label, key, options) => (
    <label className="grid gap-1.5">{label}
      <select className={field} value={prefs[key]} onChange={e => update({ [key]: e.target.value })}>
        {Object.entries(options).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );
  const toggle = (label, key) => <label className="flex items-center gap-2">
    <input type="checkbox" checked={prefs[key]} onChange={e => update({ [key]: e.target.checked })} />{label}
  </label>;
  return <div className="grid items-start gap-4 lg:grid-cols-2">
    <section className={box}>
      <Heading title="Aparência e navegação" reset={() => update(APPEARANCE)} />
      <p className="text-xs text-zinc-400">Estas preferências de interface ficam neste navegador.</p>
      <div className="flex flex-wrap gap-2">
        {Object.entries(THEMES).map(([name, accent]) =>
          <button key={name} type="button" className={button + ' flex items-center gap-2'}
            aria-pressed={accent === prefs.accent} onClick={() => update({ accent })}>
            <span className="size-3 rounded-full" style={{ backgroundColor: accent }} />{name}
          </button>)}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2">Cor personalizada
          <input type="color" value={prefs.accent} onChange={e => update({ accent: e.target.value })} />
        </label>
        <input className={field + ' w-24 font-mono'} aria-label="Cor HEX" maxLength={7} value={hex ?? prefs.accent}
          onChange={e => {
            setHex(e.target.value);
            const match = e.target.value.match(/^#?([\da-f]{6})$/i);
            if (match) update({ accent: '#' + match[1].toLowerCase() });
          }}
          onBlur={() => setHex(null)} />
      </div>
      {toggle('Usar a cor do personagem na ficha', 'matchCharacter')}
      {select('Densidade das tabelas', 'density', DENSITIES)}
      {select('Tela inicial', 'home', { last: 'Última tela utilizada', ...ROUTES })}
      {toggle('Lembrar o último personagem selecionado', 'remember')}
    </section>
    <section className={box}>
      <h2 className="text-base font-bold text-white">Imagens dos personagens</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {select('Lista lateral', 'sidebar', { avatar: 'Avatar', art: 'Retrato recortado', none: 'Somente nome' })}
        {select('Tabelas', 'tables', { avatar: 'Avatar', none: 'Somente nome' })}
        {select('Ranking', 'ranking', art)}
        {select('Card PNG', 'png', art)}
        {select('Ficha de equipamentos', 'showcase', { ...art, none: 'Sem imagem' })}
      </div>
      {[['scale', 'Tamanho', 60, 130], ['opacity', 'Opacidade', 10, 100]].map(([key, label, min, max]) =>
        <label key={key} className="grid grid-cols-[6rem_1fr_3rem] items-center gap-2">{label}
          <input className="min-w-0 w-full" type="range" min={min} max={max} step="5" value={prefs[key]}
            onChange={e => update({ [key]: e.target.valueAsNumber })} />{prefs[key]}%
        </label>)}
      {toggle('Brilho de fundo na ficha', 'glow')}
      {toggle('Animar a arte na ficha', 'motion')}
    </section>
  </div>;
}

export function RosterSettings({ prefs, update, characters, data }) {
  const [limit, setLimit] = useState(350);
  const attack = useMemo(() => currentAttack(data), [data]);
  const show = predicate => update({ hidden: characters.filter(c => !predicate(data.characters[c.id], c.id)).map(c => c.id) });
  const toggle = (key, id) => update({ [key]: prefs[key].includes(id) ? prefs[key].filter(v => v !== id) : [...prefs[key], id] });
  return <section className={box}>
    <Heading title="Personagens da conta" reset={() => update(ROSTER)} />
    <p className="text-xs text-zinc-400">Os atalhos mudam apenas a visibilidade. A coluna Estatísticas define quem entra no resumo e nos rankings. Os dados e bônus de coleção são preservados.</p>
    <div className="flex flex-wrap gap-2">
      <button className={button} onClick={() => show(() => true)}>Mostrar todos</button>
      <button className={button} onClick={() => show(() => false)}>Ocultar todos</button>
      <button className={button} onClick={() => show(st => st.favorite)}>Só favoritos</button>
      <button className={button} onClick={() => show(st => Object.values(st.equipment).some(Boolean) || Object.values(st.visual).some(Boolean))}>Só com equipamentos ou visuais</button>
      <label className="flex items-center gap-2">AT (k)
        <input type="number" min="0" className={field + ' w-24'} value={limit} onChange={e => setLimit(e.target.value)} />
      </label>
      <button className={button} disabled={limit === '' || limit < 0} onClick={() => show((_, id) => attack[id] >= limit * 1000)}>Mostrar a partir deste AT</button>
    </div>
    <div className="max-h-[60vh] overflow-auto rounded-xl border border-zinc-800">
      <table className="w-full text-center text-xs">
        <thead className="sticky top-0 bg-slate-950 text-zinc-300"><tr>
          <th className="p-3 text-left">Personagem</th><th>AT</th><th>Exibir</th><th>Estatísticas</th>
        </tr></thead>
        <tbody className="divide-y divide-zinc-800">
          {characters.map(c => <tr key={c.id}>
            <th className="flex items-center gap-2 p-2"><CharacterAvatar char={c} compact />{c.name}</th>
            <td className="font-mono">{attack[c.id].toLocaleString('pt-BR')}</td>
            {['hidden', 'excluded'].map(key => <td key={key}>
              <input type="checkbox" className="size-4" checked={!prefs[key].includes(c.id)}
                aria-label={(key === 'hidden' ? 'Exibir ' : 'Contabilizar ') + c.name} onChange={() => toggle(key, c.id)} />
            </td>)}
          </tr>)}
        </tbody>
      </table>
    </div>
  </section>;
}

export function DashboardSettings({ prefs, update }) {
  const { cards } = prefs;
  const move = (id, target) => {
    const next = cards.filter(key => key !== id);
    if (!cards.includes(id) || target < 0 || target > next.length) return;
    next.splice(target, 0, id);
    update({ cards: next });
  };
  return <section className={box}>
    <Heading title="Indicadores do Painel de Resumo" reset={() => update(DASHBOARD)} />
    <label className="flex items-center gap-2"><input type="checkbox" checked={prefs.showDashboard}
      onChange={e => update({ showDashboard: e.target.checked })} />Mostrar resumo acima das abas</label>
    <div className="flex flex-wrap gap-2">
      {Object.entries(PRESETS).map(([name, ids]) => <button className={button} key={name}
        aria-pressed={ids.join() === cards.join()} onClick={() => update({ cards: ids, showDashboard: true })}>{name}</button>)}
    </div>
    <p className="text-xs text-zinc-400">Marque os indicadores desejados. Arraste os selecionados ou use as setas para ordenar o painel.</p>
    <div className="grid gap-2 lg:grid-cols-2">
      {[...cards, ...Object.keys(CARDS).filter(id => !cards.includes(id))].map((id, i) => {
        const active = cards.includes(id);
        return <div key={id} draggable={active} onDragStart={e => e.dataTransfer.setData('text/plain', id)}
          onDragOver={e => active && e.preventDefault()} onDrop={e => { e.preventDefault(); move(e.dataTransfer.getData('text/plain'), i); }}
          className={'flex items-center gap-2 rounded-xl border p-2 ' + (active ? 'cursor-grab border-indigo-400/40 bg-indigo-500/10' : 'border-zinc-800 text-zinc-400')}>
          <label className="flex flex-1 items-center gap-2">
            <input type="checkbox" checked={active} onChange={() => update({ cards: active ? cards.filter(k => k !== id) : [...cards, id] })} />
            {active && <span className="text-xs text-indigo-200">{i + 1}</span>}{CARDS[id]}
          </label>
          {active && [-1, 1].map(d => <button key={d} className={button} disabled={i+d < 0 || i+d >= cards.length}
            aria-label={(d < 0 ? 'Subir ' : 'Descer ') + CARDS[id]} onClick={() => move(id, i+d)}>{d < 0 ? '↑' : '↓'}</button>)}
        </div>;
      })}
    </div>
  </section>;
}
