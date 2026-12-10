import React from 'react';

export function SettingsTab({
  nextResetCountdown,
  onResetOrder,
  onRequestWeeklyReset,
  onExportJson,
  onTriggerImportJson,
  onRequestWipe,
  cloudConfig,
  setCloudConfig,
  cloudBusy,
  onPullFromCloud,
  onPushToCloud,
  onOpenCloudTutorial,
  accountSummaryText,
  onCopyAccountSummary,
}) {
  return (
    <div className="space-y-5 max-w-4xl">
      <div className="rounded-2xl border border-zinc-800/90 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white">Gerenciamento de Dados e Ordem</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Backup local em JSON, reset semanal manual, ordem dos personagens ou limpeza total.
            </p>
          </div>
          <span className="text-xs font-mono text-amber-300">
            Próximo reset: {nextResetCountdown}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onResetOrder}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border border-zinc-700 transition-colors"
          >
            Ordem Original
          </button>
          <button
            type="button"
            onClick={onRequestWeeklyReset}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-400/40 transition-colors"
          >
            Reset Semanal
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600/25 hover:bg-indigo-600/35 text-indigo-200 border border-indigo-400/45 transition-colors"
          >
            Exportar JSON
          </button>
          <button
            type="button"
            onClick={onTriggerImportJson}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-200 border border-emerald-400/45 transition-colors"
          >
            Importar JSON
          </button>
          <button
            type="button"
            onClick={onRequestWipe}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-rose-600/20 hover:bg-rose-600/30 text-rose-200 border border-rose-500/45 transition-colors"
          >
            Limpar Tudo
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800/90 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white">Salvamento em Nuvem (JSONBin.io)</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Sincronize seu progresso entre navegadores ou dispositivos usando um Bin do JSONBin.io.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCloudTutorial}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border border-sky-400/45 transition-colors"
          >
            Como configurar?
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">X-Master-Key</label>
            <input
              type="password"
              value={cloudConfig.apiKey}
              onChange={(e) => setCloudConfig((prev) => ({ ...prev, apiKey: e.target.value }))}
              placeholder="$2a$10$..."
              className="w-full bg-zinc-950 border border-zinc-700/80 rounded-lg px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-sky-500/60"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">
              Bin ID (deixe vazio para criar no 1º envio)
            </label>
            <input
              type="text"
              value={cloudConfig.binId}
              onChange={(e) => setCloudConfig((prev) => ({ ...prev, binId: e.target.value }))}
              placeholder="ex: 675a1b2c..."
              className="w-full bg-zinc-950 border border-zinc-700/80 rounded-lg px-3 py-2 text-xs font-mono text-zinc-100 focus:outline-none focus:ring-2 focus:ring-sky-500/60"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={Boolean(cloudConfig.autoSync)}
              onChange={(e) => setCloudConfig((prev) => ({ ...prev, autoSync: e.target.checked }))}
              className="rounded border-zinc-700 bg-zinc-950 text-sky-500 focus:ring-sky-500"
            />
            <span>Sincronizar automaticamente ao alterar dados</span>
          </label>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={cloudBusy}
              onClick={onPullFromCloud}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-zinc-100 border border-zinc-700 transition-colors"
            >
              {cloudBusy ? 'Aguarde...' : 'Carregar da Nuvem'}
            </button>
            <button
              type="button"
              disabled={cloudBusy}
              onClick={onPushToCloud}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-600/25 hover:bg-sky-600/35 disabled:opacity-50 text-sky-200 border border-sky-400/50 transition-colors"
            >
              {cloudBusy ? 'Salvando...' : 'Salvar na Nuvem'}
            </button>
          </div>
        </div>

        {cloudConfig.lastSyncedAt && (
          <p className="text-xs text-zinc-400">
            Última sincronização: <span className="font-mono text-zinc-200">{cloudConfig.lastSyncedAt}</span>
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-zinc-800/90 bg-[#111827] p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white">Resumo Rápido da Conta (Texto / Discord)</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Copie um panorama pronto da sua conta para colar no Discord, guilda ou anotações.
            </p>
          </div>
          <button
            type="button"
            onClick={onCopyAccountSummary}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-200 border border-emerald-400/50 transition-colors"
          >
            Copiar Resumo
          </button>
        </div>

        <pre className="w-full rounded-xl bg-zinc-950/90 border border-zinc-800/90 p-3.5 text-xs font-mono text-zinc-300 whitespace-pre-wrap leading-relaxed select-all">
          {accountSummaryText}
        </pre>
      </div>
    </div>
  );
}
