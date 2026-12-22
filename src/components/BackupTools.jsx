import { useState } from 'react';
import { CHARACTERS } from '../constants/characters';
import { backupCharacters, exportCharacter } from '../utils/characterBackup';

const card = 'rounded-2xl border border-zinc-800 bg-[#111827] p-5 space-y-3 text-xs text-zinc-300';
const control = 'max-w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2';
const button = 'rounded-lg bg-sky-900 px-3 py-2 font-semibold text-sky-100 hover:bg-sky-800 disabled:opacity-40';

export function BackupTools({ data, backups, downloadJsonData, onRestore, history, onUndo, onRedo }) {
  const [id, setId] = useState(CHARACTERS[0].id);
  const [file, setFile] = useState(null);
  const [source, setSource] = useState('');
  const [error, setError] = useState('');
  const raw = source === 'file' ? file?.data : backups.find(b => b.id === source)?.data;
  const choices = raw ? CHARACTERS.filter(c => raw.characterId === c.id || raw.characters?.[c.id]) : CHARACTERS;
  const char = choices.find(c => c.id === id) || choices[0];

  async function readFile(event) {
    const input = event.target;
    const selected = input.files[0];
    if (!selected) return;
    input.value = '';
    setSource('');
    setFile(null);
    setError('');
    try {
      const parsed = JSON.parse(await selected.text());
      const chars = backupCharacters(parsed);
      setId(chars.find(c => c.id === id)?.id || chars[0].id);
      setFile({ data: parsed, name: selected.name });
      setSource('file');
    } catch {
      setError('Arquivo inválido. Selecione um JSON de personagem ou da conta.');
    }
  }

  function restore() {
    if (!window.confirm('Substituir somente os dados de ' + char.name + '? Os demais personagens e o histórico de AT serão mantidos.')) return;
    try {
      onRestore(raw, char);
      setSource('');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  return <>
    <section className={card}>
      <h2 className="text-base font-bold text-white">Backup por personagem</h2>
      <div className="flex flex-wrap gap-2">
        <select aria-label="Personagem do backup" className={control} value={char?.id || ''} onChange={e => setId(e.target.value)}>
          {choices.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button className={button} disabled={!char} onClick={() => downloadJsonData(exportCharacter(data, char.id), 'gc-tracker-' + char.id + '.json')}>Exportar personagem atual</button>
      </div>
      <p>Restaure um personagem de um backup local ou importe um JSON individual ou da conta.</p>
      <input type="file" aria-label="Importar personagem" accept=".json,application/json" className="max-w-full file:mr-2 file:rounded-lg file:bg-sky-900 file:px-3 file:py-2 file:text-white" onChange={readFile} />
      <select className={control + ' w-full'} aria-label="Origem da restauração" value={raw ? source : ''} onChange={e => { setSource(e.target.value); setError(''); }}>
        <option value="">Escolher backup</option>
        {file && <option value="file">{file.name}</option>}
        {backups.map(b => <option key={b.id} value={b.id}>{new Date(b.createdAt).toLocaleString('pt-BR')} · {b.reason}</option>)}
      </select>
      {error && <p role="alert" className="text-amber-300">{error}</p>}
      <button disabled={!raw || !char} className={button} onClick={restore}>Restaurar somente {char?.name}</button>
    </section>
    <section className={card}>
      <h2 className="text-base font-bold text-white">Histórico de alterações</h2>
      <p>Até 30 alterações da conta nesta sessão. O histórico é limpo ao recarregar ou registrar uma leitura automática de AT.</p>
      <button className={button} disabled={!history.length} onClick={onUndo}>Desfazer última alteração (Ctrl+Z)</button>
      <button className={button + ' ml-2'} disabled={!onRedo} onClick={onRedo}>Refazer (Ctrl+Y)</button>
      <ol className="max-h-40 overflow-auto divide-y divide-zinc-800">
        {history.map(({ time, label }, i) => <li key={i} className="flex gap-3 py-2">
          <time className="text-zinc-400">{new Date(time).toLocaleTimeString('pt-BR')}</time>{label}
        </li>)}
      </ol>
    </section>
  </>;
}
