import React from 'react';

export function CloudTutorialModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Como configurar o Salvamento em Nuvem"
        className="w-full max-w-xl rounded-2xl border border-zinc-800 bg-[#111827] text-zinc-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 bg-[#0d1320]">
          <div>
            <h3 className="text-base font-bold text-white">
              Como configurar o Salvamento em Nuvem (JSONBin.io)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Passo a passo rápido para sincronizar seu progresso entre dispositivos
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-white px-2 py-1 rounded-lg hover:bg-zinc-800 text-sm font-bold"
            aria-label="Fechar tutorial"
          >
            ✕
          </button>
        </div>

        <div className="p-5 space-y-3.5 text-xs sm:text-sm text-zinc-300 leading-relaxed max-h-[75vh] overflow-y-auto">
          <div className="rounded-xl bg-zinc-950/80 border border-zinc-800/90 p-3.5">
            <p className="font-semibold text-sky-300">1. Crie sua conta no JSONBin.io</p>
            <p className="mt-1 text-zinc-300">
              Acesse <span className="font-mono text-zinc-100">jsonbin.io</span>, crie uma conta gratuita e entre no painel principal.
            </p>
          </div>

          <div className="rounded-xl bg-zinc-950/80 border border-zinc-800/90 p-3.5">
            <p className="font-semibold text-sky-300">2. Copie sua X-Master-Key</p>
            <p className="mt-1 text-zinc-300">
              Vá em <strong>API Keys</strong> (no menu lateral ou perfil), copie a sua <span className="font-mono text-zinc-100">X-Master-Key</span> e cole no campo correspondente aqui na aba <strong>Configuração</strong>.
            </p>
          </div>

          <div className="rounded-xl bg-zinc-950/80 border border-zinc-800/90 p-3.5">
            <p className="font-semibold text-sky-300">3. Salve pela primeira vez para gerar o Bin ID</p>
            <p className="mt-1 text-zinc-300">
              Deixe o campo <strong>Bin ID</strong> em branco no primeiro envio e clique em <strong>Salvar na Nuvem</strong>. O app criará o bin automaticamente e preencherá o <strong>Bin ID</strong> para você.
            </p>
          </div>

          <div className="rounded-xl bg-zinc-950/80 border border-zinc-800/90 p-3.5">
            <p className="font-semibold text-sky-300">4. Use em outro navegador ou dispositivo</p>
            <p className="mt-1 text-zinc-300">
              No outro navegador ou celular, cole a mesma <strong>X-Master-Key</strong> e o mesmo <strong>Bin ID</strong>, depois clique em <strong>Carregar da Nuvem</strong>. Você também pode ativar a sincronização automática se preferir.
            </p>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-zinc-800 bg-[#0d1320] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/50 transition-colors"
          >
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
}
