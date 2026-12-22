import { BuildQr } from '../BuildQr';
import React, { useEffect, useState } from 'react';
import { decodeCharacterBuild, encodeCharacterBuild } from '../../utils/buildShare';

export function BuildShareModal({
  initialCode = '',
  open,
  onClose,
  character,
  charState,
  onSimulateImportedBuild,
  onApplyImportedBuild,
}) {
  const [exportCode, setExportCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [importCode, setImportCode] = useState(initialCode);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !character || !charState) {
      setExportCode('');
      return undefined;
    }
    let cancelled = false;
    setCopied(false);
    setImportCode(initialCode);
    setError('');
    if (initialCode) return;
    encodeCharacterBuild(character.id, character.name, charState)
      .then((code) => {
        if (!cancelled) setExportCode(code);
      })
      .catch(() => {
        if (!cancelled) setError('Erro ao gerar o código compacto da build.');
      });
    return () => {
      cancelled = true;
    };
  }, [open, character, charState, initialCode]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !character) return null;

  const handleCopy = async () => {
    if (!exportCode) return;
    try {
      await navigator.clipboard.writeText(exportCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setError('Não foi possível copiar automaticamente. Selecione o texto e copie com Ctrl+C.');
    }
  };

  const handleImport = async (mode) => {
    setError('');
    try {
      const decoded = await decodeCharacterBuild(importCode);
      if (mode === 'simulate') {
        onSimulateImportedBuild(decoded);
      } else {
        if (!window.confirm('Substituir a build de ' + character.name + ' pelo código recebido?')) return;
        onApplyImportedBuild(decoded);
      }
      onClose();
    } catch (err) {
      setError(err?.message || 'Código inválido.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Compartilhar ou Importar Build — ${character.name}`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl border border-indigo-500/40 bg-[#0d1320] text-zinc-100 shadow-2xl shadow-black/75 overflow-hidden flex flex-col max-h-[88vh]"
      >
        <div className="px-5 py-4 border-b border-zinc-800/90 bg-[#0a0f1c] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span>🔗</span>
              <span>Compartilhar / Importar Build — {character.name}</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Código compacto para mandar no Discord ou colar a build de um amigo direto no Simulador.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-lg text-xs font-bold text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800"
          >
            ✕
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto">
          {initialCode && <p className="text-sm text-emerald-300">Build recebida para {character.name}. Você pode testar no simulador antes de salvar.</p>}
          {!initialCode && <>
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/75 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
                  <span>Exportar build de {character.name}</span>
                  {exportCode && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/15 border border-indigo-400/35 text-indigo-200 normal-case">
                      {exportCode.length} caracteres
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Inclui Equipamentos, Visual, Mascote, Título, Runas, Despertar e Nível Chase.
                </p>
              </div>
              <button
                type="button"
                disabled={!exportCode}
                onClick={handleCopy}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors shrink-0 disabled:opacity-40 ${
                  copied
                    ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-400/40'
                }`}
              >
                {copied ? '✓ Copiado!' : '📋 Copiar Código'}
              </button>
            </div>
            <input
              type="text"
              readOnly
              value={exportCode}
              onFocus={(e) => e.target.select()}
              className="w-full rounded-lg bg-[#070b14] border border-zinc-800 px-3 py-2 text-xs font-mono text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500/60"
            />
            {exportCode && <BuildQr code={exportCode} character={character} />}
          </div>
          </>}

          {/* IMPORTAR */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/75 p-4 space-y-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-fuchsia-300">
                Importar build de um código (GCB3:..., GCB2:... ou GCB1:...)
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Cole o código recebido abaixo. Abrir no <strong className="text-fuchsia-200">Modo Simulador</strong> não modifica sua build real.
              </p>
            </div>
            <input
              type="text"
              value={importCode}
              onChange={(e) => {
                setImportCode(e.target.value);
                if (error) setError('');
              }}
              placeholder="Cole aqui o código começando com GCB3:..."
              className="w-full rounded-lg bg-[#070b14] border border-zinc-800 hover:border-zinc-700 px-3 py-2 text-xs font-mono text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50"
            />
            {error && (
              <div className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/35 rounded-lg px-3 py-2">
                {error}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                disabled={!importCode.trim()}
                onClick={() => handleImport('simulate')}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-fuchsia-600/25 hover:bg-fuchsia-600/35 disabled:opacity-40 text-fuchsia-100 border border-fuchsia-400/55 transition-colors"
              >
                🧪 Abrir no Simulador
              </button>
              <button
                type="button"
                disabled={!importCode.trim()}
                onClick={() => handleImport('apply')}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 disabled:opacity-40 text-emerald-200 border border-emerald-400/50 transition-colors"
              >
                📥 Aplicar em {character.name}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
