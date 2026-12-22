import { useState } from 'react';
import { VOID_AT } from '../constants/characters';
import { VOID_RUNS, VOID_DIFFICULTIES, VOID_WEEKLY_RUNS } from '../constants/gameData';
import { setBulkVoidDifficulty, voidDifficulty, voidPower } from '../utils/voidFragments';

function BulkDifficulty({ settings, onChange }) {
  const [scope, setScope] = useState('both');
  const [undo, setUndo] = useState(null);

  function apply(difficulty) {
    const next = setBulkVoidDifficulty(settings, scope, difficulty);
    setUndo({ before: settings, after: next });
    onChange(next);
  }

  return (
    <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/40 p-3 text-xs">
      <label className="flex flex-wrap items-center justify-between gap-2 font-semibold text-zinc-200">
        Aplicar em lote
        <select value={scope} onChange={e => setScope(e.target.value)}
          className="rounded-lg border border-zinc-700 bg-zinc-950 p-1.5">
          <option value="both">Armadura e Acessório</option>
          {VOID_RUNS.map(run => <option key={run.id} value={run.id}>Só {run.label}</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {VOID_DIFFICULTIES.map(level => (
          <button key={level.id} type="button" onClick={() => apply(level.id)}
            className="rounded-lg border border-indigo-400/30 bg-indigo-500/10 py-2 font-semibold text-indigo-200 hover:bg-indigo-500/25">
            Todos {level.label}
          </button>
        ))}
        <button type="button" onClick={() => apply('')}
          className="rounded-lg border border-zinc-700 py-2 font-semibold text-zinc-300 hover:bg-zinc-800">
          Ninguém faz
        </button>
      </div>
      <p className="text-zinc-400" role="status">
        {undo?.after === settings ? (
          <>Seleção aplicada a todos.{' '}
            <button type="button" className="text-indigo-300 underline" onClick={() => onChange(undo.before)}>
              Desfazer
            </button>
          </>
        ) : 'Altera a dificuldade de todos os personagens sem marcar as semanais.'}
      </p>
    </div>
  );
}

export function VoidFragmentSettings({ data, characters, onChange }) {
  const settings = data.voidSettings;
  const auto = settings.mode === 'auto';
  const update = (id, patch) => onChange({ ...settings, [id]: { ...settings[id], ...patch } });
  const rows = characters.map(char => ({ char, power: auto ? voidPower(data, char) : null }));

  return (
    <section className="rounded-2xl border border-zinc-800 bg-[#111827] p-5 space-y-4">
      <label className="flex items-center gap-3 font-bold text-white cursor-pointer">
        <input type="checkbox" className="size-4 accent-indigo-500"
          checked={settings.mode !== 'off'}
          onChange={e => onChange({ ...settings, mode: e.target.checked ? 'manual' : 'off' })} />
        Adicionar fragmentos automaticamente na contagem
      </label>
      <p className="text-xs leading-relaxed text-zinc-400">
        Marcar um Void na semana soma a recompensa na Calculadora do Vazio. Desmarcar desfaz a soma.
        O reset semanal mantém o saldo. A opção só vale para novas marcações.
      </p>
      {settings.mode !== 'off' && (
        <>
          <label className="flex items-start gap-3 rounded-lg bg-zinc-950/50 p-3 cursor-pointer">
            <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-indigo-500"
              checked={settings.convertPieces}
              onChange={e => onChange({ ...settings, convertPieces: e.target.checked })} />
            <span className="text-sm font-semibold text-zinc-100">
              Converter pedaços em inteiros automaticamente
              <span className="block mt-1 text-xs font-normal text-zinc-400">
                A cada nova marcação, 2 pedaços da recompensa viram 1 inteiro. Para saldos anteriores, use Converter na Calculadora do Vazio.
              </span>
            </span>
          </label>
          <div className="flex flex-wrap gap-2">
            {[['manual', 'Escolher por personagem'], ['auto', 'Automático por gear']].map(([mode, label]) => (
              <button key={mode} type="button" aria-pressed={settings.mode === mode}
                onClick={() => onChange({ ...settings, mode })}
                className="grow rounded-lg border border-zinc-700 px-3 py-2 text-xs font-semibold text-zinc-300 aria-pressed:border-indigo-400 aria-pressed:bg-indigo-500/20 aria-pressed:text-indigo-100">
                {label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {VOID_DIFFICULTIES.map(level => (
              <div key={level.id} className="rounded-lg bg-zinc-950/60 py-2 px-1 text-xs text-zinc-300">
                <strong className="block text-indigo-200">{level.label} · {VOID_WEEKLY_RUNS} idas</strong>
                {settings.convertPieces
                  ? `${(level.full + level.half / 2) * VOID_WEEKLY_RUNS} inteiros`
                  : `${level.full * VOID_WEEKLY_RUNS} inteiros + ${level.half * VOID_WEEKLY_RUNS} pedaços`}
              </div>
            ))}
          </div>
          {auto && (
            <details className="text-xs text-zinc-300">
              <summary className="cursor-pointer font-semibold text-indigo-200">AT mínimo por dificuldade</summary>
              <p className="mt-2">O Ataque Total calculado define a maior dificuldade disponível em cada categoria. Os limites já vêm definidos. Apague um valor para voltar ao padrão.</p>
              {VOID_RUNS.map(({ id, label }) => (
                <div key={id} className="mt-2 flex items-end gap-2">
                  <span className="w-20 shrink-0 py-2">{label}</span>
                  {VOID_DIFFICULTIES.map(level => (
                    <label key={level.id} className="flex-1 min-w-0">
                      {level.label}
                      <input type="number" min="0" step="1" placeholder={String(VOID_AT[id][level.id])} aria-label={label + ' — ' + level.label}
                        className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 p-2 text-white"
                        value={settings[id].limits[level.id] ?? ''}
                        onBlur={e => {
                          if (!e.target.value) update(id, { limits: { ...settings[id].limits, [level.id]: VOID_AT[id][level.id] } });
                        }}
                        onChange={e => {
                          const n = e.target.valueAsNumber;
                          if (e.target.value && (!Number.isSafeInteger(n) || n < 0)) return;
                          update(id, { limits: { ...settings[id].limits, [level.id]: e.target.value ? n : null } });
                        }} />
                    </label>
                  ))}
                </div>
              ))}
              <button type="button" className="mt-3 text-indigo-300 hover:underline"
                onClick={() => onChange({
                  ...settings,
                  armor: { ...settings.armor, limits: { ...VOID_AT.armor } },
                  acc: { ...settings.acc, limits: { ...VOID_AT.acc } },
                })}>
                Restaurar limites padrão
              </button>
            </details>
          )}
          {!auto && <BulkDifficulty settings={settings} onChange={next => onChange(next, true)} />}
          <div className="max-h-72 overflow-auto rounded-xl border border-zinc-800">
            <table className="w-full text-xs text-zinc-300 text-center">
              <thead className="sticky top-0 bg-slate-950 text-zinc-400">
                <tr>
                  <th className="text-left p-3">Personagem</th>
                  {auto && <th>AT</th>}
                  {VOID_RUNS.map(run => <th key={run.id} className="px-1">{run.label}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {rows.map(({ char, power }) => (
                  <tr key={char.id} className="hover:bg-white/5">
                    <th className="p-2.5 text-left font-medium">{char.name}</th>
                    {auto && <td className="font-mono">{power.toLocaleString('pt-BR')}</td>}
                    {VOID_RUNS.map(({ id, label }) => {
                      const selected = settings[id].selected;
                      const active = voidDifficulty(settings, id, char.id, power);
                      return (
                        <td key={id}>
                          {auto ? (
                            <span className={active ? 'text-emerald-300' : 'text-zinc-500'}>{active?.label || '—'}</span>
                          ) : (
                            <select value={selected[char.id] || ''} className="rounded-md border border-zinc-700 bg-zinc-950 p-1.5 text-xs"
                              aria-label={char.name + ' — ' + label}
                              onChange={e => update(id, { selected: { ...selected, [char.id]: e.target.value } })}>
                              <option value="">Não faz</option>
                              {VOID_DIFFICULTIES.map(level => <option key={level.id} value={level.id}>{level.label}</option>)}
                            </select>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
