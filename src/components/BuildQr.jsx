import { PngPreview } from './PngPreview';
import { useMemo, useState } from 'react';
import qrcode from 'qrcode-generator';
import { buildLink } from '../utils/buildLink';

function renderQr(link) {
  if (link.length > 2953) return null;
  const qr = qrcode(0, link.length <= 2331 ? 'M' : 'L');
  qr.addData(link, 'Byte');
  qr.make();
  const count = qr.getModuleCount();
  const canvas = document.createElement('canvas');
  const scale = Math.max(5, Math.ceil(800 / (count + 8)));
  canvas.width = canvas.height = (count + 8) * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000';
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.isDark(row, col)) ctx.fillRect((col + 4) * scale, (row + 4) * scale, scale, scale);
    }
  }
  return canvas.toDataURL();
}

export function BuildQr({ code, character }) {
  const [preview, setPreview] = useState(false);
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const link = buildLink(code, window.location);
  const png = useMemo(() => {
    if (!visible) return null;
    try { return renderQr(link); }
    catch { return null; }
  }, [visible, link]);
  return <div className="space-y-2 text-xs">
    <div className="flex gap-4 text-indigo-200">
      <button onClick={() => setVisible(!visible)} aria-expanded={visible}>{visible ? 'Ocultar QR Code' : 'Gerar QR Code'}</button>
      <button onClick={async () => {
        try { await navigator.clipboard.writeText(link); setMessage('Link copiado!'); }
        catch { setMessage('Selecione o link para copiar.'); }
      }}>Copiar link</button>
      <span role="status">{message}</span>
    </div>
    {(visible || message) && <input aria-label="Link da build" readOnly value={link} onFocus={e => e.target.select()}
      className="w-full rounded bg-zinc-900 p-2 text-zinc-300" />}
    {visible && (png ? <div className="space-y-2 text-center">
      <img className="mx-auto w-full max-w-80" src={png} alt={'QR Code da build de ' + character.name} />
      <button type="button" aria-haspopup="dialog" className="inline-block rounded-lg bg-indigo-700 px-3 py-2" onClick={() => setPreview(true)}>Prévia do QR Code</button>
      {preview && <PngPreview src={png} filename={'gc-tracker-' + character.id + '-qr.png'} onClose={() => setPreview(false)} />}
      <p className="text-zinc-400">Escaneie com a câmera para revisar a build no tracker antes de aplicar.</p>
    </div> : <p className="text-amber-300">Não foi possível gerar o QR Code. Para builds grandes, compartilhe o código ou o link.</p>)}
  </div>;
}
