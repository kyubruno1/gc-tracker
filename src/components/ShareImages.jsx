import { PngPreview } from './PngPreview';
import { useState } from 'react';
import { readStyle, saveStyle, shareStyle, signature } from '../utils/shareImages';

export function PngButton({ name, filename = 'gc-tracker-' + name + '.png', renderImage, children, className, ...props }) {
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function openPreview() {
    setBusy(true);
    setError(false);
    try {
      const canvas = await renderImage();
      setPreview({ src: canvas.toDataURL('image/png'), filename });
    }
    catch { setError(true); }
    finally { setBusy(false); }
  }
  return <>
    <button type="button" aria-haspopup="dialog" {...props} onClick={openPreview} disabled={busy}
      className={className || 'rounded-lg border border-indigo-400/40 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-100 hover:bg-indigo-500/30'}>
      {busy ? 'Gerando…' : children}
    </button>
    {preview && <PngPreview {...preview} onClose={() => setPreview(null)} />}
    {error && <span role="alert" className="text-xs text-amber-300">Não foi possível gerar o PNG.</span>}
  </>;
}

export function ShareSettings() {
  const [style, setStyle] = useState(readStyle);
  const [error, setError] = useState(false);
  function update(patch) {
    const next = { ...style, ...patch };
    setStyle(next);
    try { saveStyle(next); setError(false); }
    catch { setError(true); }
  }
  return <section className="grid gap-6 rounded-2xl border border-zinc-800 bg-[#111827] p-5 text-sm text-zinc-200 md:grid-cols-2">
    <div className="space-y-4">
      <h2 className="text-base font-bold">Compartilhamento de imagens</h2>
      <p className="text-xs text-zinc-400">Os campos são opcionais e aparecem nos PNGs. As preferências ficam neste navegador, fora do código da build.</p>
      {[['nickname', 'Nickname'], ['guild', 'Guilda'], ['server', 'Servidor']].map(([key, label]) =>
        <label key={key} className="block">{label}
          <input maxLength={24} value={style[key]} onChange={e => update({ [key]: e.target.value })}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 p-2" />
        </label>)}
      <div className="flex flex-wrap gap-6">
        {[['accent', 'Destaque'], ['background', 'Fundo']].map(([key, label]) =>
          <label className="flex items-center gap-2" key={key}>{label}
            <input type="color" value={style[key]} onChange={e => update({ [key]: e.target.value })} />
          </label>)}
      </div>
      <label className="block text-xs"><input type="checkbox" checked={style.characterColor}
        onChange={e => update({ characterColor: e.target.checked })} /> Usar a cor do personagem nos PNGs de Status e Itens</label>
      <button onClick={() => update(shareStyle())} className="text-xs font-bold text-indigo-300">Restaurar padrões</button>
      {error && <p role="alert">Não foi possível salvar as preferências neste navegador.</p>}
    </div>
    <div className="space-y-3 self-center">
      <div className="rounded-2xl p-3" style={{ background: 'linear-gradient(125deg,' + style.accent + '44,transparent),' + style.background }}>
        <div className="space-y-6 rounded-xl bg-gray-950/80 p-5">
          <h3 className="border-l-4 pl-3 text-xl font-bold text-white" style={{ borderColor: style.accent }}>Ranking de Ataque Total</h3>
          {['Elesis', 'Lire', 'Arme'].map((name, i) => <div key={name} className="flex items-center gap-3">
            <span className="w-16">{name}</span><div className="h-2 rounded-full" style={{ background: style.accent, width: (65 - 15 * i) + '%' }} />
          </div>)}
          <div className="flex justify-between gap-3 text-xs"><span className="break-all">{signature(style) || 'Grand Chase Classic'}</span>
            <b className="shrink-0" style={{ color: style.accent }}>GC TRACKER</b></div>
        </div>
      </div>
      <p className="text-xs text-zinc-400">Prévia ilustrativa. Baixe as imagens no Resumo, em Evolução de AT e na ficha do personagem. Para gerar um QR Code, abra Compartilhar na ficha.</p>
    </div>
  </section>;
}
