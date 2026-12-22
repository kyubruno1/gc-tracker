import { PngButton } from '../components/ShareImages';
import { historyImage } from '../utils/shareImages';
import React, { useMemo, useState } from 'react';
import { CharacterAvatar } from '../components/ui/CharacterAvatar';
import { attackRanking, currentAttack, monthStart } from '../utils/attackHistory';
import { getLatestWednesdayResetMs } from '../utils/dateReset';

const date = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo' });
const number = value => value == null ? '—' : value.toLocaleString('pt-BR');
const delta = value => (value > 0 ? '+' : '') + number(value);
const color = value => value > 0 ? 'text-emerald-300' : value < 0 ? 'text-rose-300' : 'text-zinc-400';
const panel = 'rounded-2xl border border-zinc-800 bg-[#111827]';

function AttackChart({ history, row }) {
  const [focus, setFocus] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const records = history.filter(p => p.values[row.char.id] != null);
  const points = (expanded ? records : records.slice(-12)).map(p => ({
    label: date.format(p.at), value: p.values[row.char.id],
  }));
  points.push({ label: 'Agora', value: row.value });
  const active = points[focus] || points.at(-1);
  const values = points.map(p => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const x = i => 100 * i / (points.length - 1 || 1);
  const y = value => max === min ? 50 : 92 - (value - min) * 84 / (max - min);
  const line = points.map((p, i) => x(i) + ',' + y(p.value)).join(' ');
  return (
    <div className="mt-4">
      <div className="flex justify-between items-center gap-2 text-xs text-zinc-400">
        <span>{active.label} · <strong className="font-mono text-indigo-200">{number(active.value)} AT</strong></span>
        <PngButton name={row.char.id + '-evolucao-at'} renderImage={() => historyImage(row.char, points)}>Gráfico em PNG</PngButton>
        {records.length > 12 && (
          <button type="button" className="text-indigo-300 hover:underline"
            onClick={() => { setExpanded(!expanded); setFocus(null); }}>
            {expanded ? 'Últimos 12 registros' : 'Ver todos os registros'}
          </button>
        )}
      </div>
      {records.length <= 1 && min === max ? (
        <div className="my-4 rounded-xl border border-dashed border-indigo-400/30 bg-indigo-500/5 p-6 text-center text-sm text-zinc-300">
          {records.length ? `Primeiro registro em ${points[0].label}. ` : 'Ainda sem registros. '}
          O gráfico aparece quando o AT mudar ou houver outro registro.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="mx-4 my-3" style={{ minWidth: (points.length - 1) * 38 }}>
            <div className="relative h-44" onMouseLeave={() => setFocus(null)}>
              <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
                <defs>
                  <linearGradient id="at-fill" x1="0" x2="0" y1="0" y2="1">
                    <stop stopColor="#818cf8" stopOpacity=".35" />
                    <stop offset="1" stopColor="#818cf8" stopOpacity=".02" />
                  </linearGradient>
                </defs>
                {[8, 50, 92].map(pos => (
                  <line key={pos} x1="0" x2="100" y1={pos} y2={pos} stroke="#334155" vectorEffect="non-scaling-stroke" />
                ))}
                <polygon points={`0,100 ${line} 100,100`} fill="url(#at-fill)" />
                <polyline points={line} fill="none" stroke="#a5b4fc" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
              </svg>
              {points.map((point, i) => (
                <button type="button" key={i} aria-label={point.label + ' · ' + number(point.value) + ' AT'}
                  className="absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full group"
                  style={{ left: x(i) + '%', top: y(point.value) + '%' }}
                  onMouseEnter={() => setFocus(i)} onFocus={() => setFocus(i)} onClick={() => setFocus(i)} onBlur={() => setFocus(null)}>
                  <span className={`size-3 rounded-full border-2 border-slate-950 group-hover:scale-125 ${point === active ? 'bg-emerald-300' : 'bg-indigo-300'}`} />
                </button>
              ))}
            </div>
            <div className="flex justify-between text-xs text-zinc-400">
              <span>{points[0].label}</span><span>Agora</span>
            </div>
          </div>
        </div>
      )}
      <div className="flex flex-wrap justify-between gap-2 text-xs text-zinc-400">
        <span>Mínimo {number(min)} · Máximo {number(max)}</span>
        <span>{points.length - 1} registro(s) + AT atual</span>
      </div>
    </div>
  );
}

export default function AttackHistoryTab({ saveData, filteredCharacters, excluded = [] }) {
  const [selectedId, setSelectedId] = useState(filteredCharacters[0].id);
  const [period, setPeriod] = useState('week');
  const history = saveData.attackHistory;
  const current = useMemo(() => currentAttack(saveData), [saveData]);
  const last = history.at(-1).at;
  const week = getLatestWednesdayResetMs(last);
  const month = monthStart(last);
  const start = period === 'week' ? week : period === 'month' ? month : 0;
  const rows = attackRanking(filteredCharacters, current, history, start);
  const ranking = rows.filter(r => !excluded.includes(r.char.id));
  const row = rows.find(r => r.char.id === selectedId) || rows.find(r => r.char.id === filteredCharacters[0].id);
  const leader = ranking[0];
  const baseline = history.find(p => p.at >= start);
  const metrics = [['Na semana', week], ['No mês', month]].map(([label, since]) => {
    const point = history.find(p => p.at >= since);
    const previous = point.values[row.char.id];
    return { label, at: point.at, gain: previous == null ? null : row.value - previous };
  });

  return (
    <section className="space-y-4">
      <div className={panel + ' p-4 sm:p-5'}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold text-white">Evolução do Ataque Total</h2>
          <div className="flex items-center gap-2">
            <CharacterAvatar char={row.char} />
            <select aria-label="Personagem do gráfico" value={row.char.id} onChange={e => setSelectedId(e.target.value)}
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white">
              {filteredCharacters.map(char => <option key={char.id} value={char.id}>{char.name}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <div className="col-span-2 rounded-xl bg-indigo-500/10 p-3 sm:col-span-1">
            <p className="text-xs text-indigo-200">AT atual</p>
            <strong className="font-mono text-2xl text-white">{number(row.value)}</strong>
          </div>
          {metrics.map(m => (
            <div key={m.label} className="rounded-xl bg-zinc-950/40 p-3">
              <p className="text-xs text-zinc-300">{m.label}</p>
              <strong className={'font-mono text-lg ' + color(m.gain)}>{delta(m.gain)}</strong>
              <p className="text-[11px] text-zinc-500">Desde {date.format(m.at)}</p>
            </div>
          ))}
        </div>
        <AttackChart key={row.char.id} history={history} row={row} />
        <p className="mt-4 text-xs text-zinc-400">
          O tracker registra o AT no reset semanal e na virada do mês. Se estiver fechado, o registro ocorre na próxima abertura.
          Cada ponto representa uma leitura salva. O último mostra o AT atual da build ativa.
        </p>
      </div>
      <div className={panel + ' overflow-hidden'}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <h3 className="font-bold text-white">Ranking de evolução</h3>
            <p className="text-xs text-zinc-400">Desde {date.format(baseline.at)} · {ranking.length} personagens nos filtros</p>
          </div>
          <div className="flex gap-1">
            {[['week', 'Semana'], ['month', 'Mês'], ['all', 'Desde o início']].map(([key, label]) => (
              <button type="button" key={key} onClick={() => setPeriod(key)} aria-pressed={period === key}
                className="rounded-lg px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-800 aria-pressed:bg-indigo-600 aria-pressed:text-white">
                {label}
              </button>
            ))}
          </div>
        </div>
        {leader?.gain > 0 && <div className="bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
          Maior evolução · {leader.char.name} · {delta(leader.gain)} AT
        </div>}
        <div className="max-h-96 overflow-auto">
          <table className="w-full text-right text-xs sm:text-sm">
            <thead className="sticky top-0 bg-slate-950 text-zinc-400">
              <tr><th className="p-3 text-left">Personagem</th><th>AT inicial</th><th>AT atual</th><th className="p-3">Variação</th></tr>
            </thead>
            <tbody className="divide-y divide-zinc-800 font-mono text-zinc-300">
              {ranking.map(entry => (
                <tr key={entry.char.id} className={entry === row ? 'bg-indigo-500/10' : 'hover:bg-zinc-800/60'}>
                  <td><button type="button" onClick={() => setSelectedId(entry.char.id)}
                    className="flex items-center gap-2 p-3 font-sans text-indigo-200 hover:underline">
                    <CharacterAvatar char={entry.char} compact location="ranking" />{entry.char.name}
                  </button></td>
                  <td className="px-2">{number(entry.previous)}</td><td>{number(entry.value)}</td>
                  <td className={'p-3 font-bold ' + color(entry.gain)}>{delta(entry.gain)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
