import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export function PngPreview({ src, filename, onClose }) {
  const dialog = useRef(null);
  const [zoom, setZoom] = useState(false);
  const [size, setSize] = useState('');
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  return createPortal(
    <dialog ref={dialog} aria-label="Prévia da imagem"
      className="m-auto w-[min(96vw,1050px)] max-w-none rounded-2xl border border-indigo-400/40 bg-[#0d1320] text-zinc-100 shadow-2xl backdrop:bg-black/80"
      onKeyDown={e => e.stopPropagation()}
      onCancel={e => { e.preventDefault(); onClose(); }}
      onClick={e => { e.stopPropagation(); if (e.target === dialog.current) onClose(); }}>
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <h2 className="font-semibold">Prévia da imagem</h2>
            <p className="truncate text-xs text-zinc-400">{filename} · {size}</p>
          </div>
          <button type="button" aria-label="Fechar prévia" onClick={onClose}
            className="rounded-lg border border-zinc-700 px-3 py-2 text-sm hover:bg-zinc-800">✕</button>
        </header>
        <div className="min-h-0 overflow-auto bg-black/50 p-2 sm:p-4" key={String(zoom)}>
          <img src={src} alt="Imagem que será salva" onClick={() => setZoom(!zoom)}
            onLoad={e => setSize(e.target.naturalWidth + ' × ' + e.target.naturalHeight + ' px')}
            className={zoom ? 'mx-auto block max-w-none cursor-zoom-out' : 'mx-auto block max-h-[min(63dvh,calc(90dvh-10rem))] max-w-full cursor-zoom-in object-contain'} />
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
          <button type="button" className="rounded-lg px-2 py-2 text-indigo-200 hover:bg-indigo-500/15"
            aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? 'Ajustar à tela' : 'Tamanho real'}</button>
          <a download={filename} href={src} onClick={() => setTimeout(onClose, 0)}
            className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-500">Baixar PNG</a>
        </footer>
      </div>
    </dialog>, document.body);
}
