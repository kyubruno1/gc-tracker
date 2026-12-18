import React from 'react';

function formatBackupDate(isoStr) {
  try {
    return new Date(isoStr).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return isoStr || '—';
  }
}

export function SettingsTab({
  nextResetCountdown,
  onResetOrder,
  onRequestWeeklyReset,
  onExportJson,
  onTriggerImportJson,
  onRequestWipe,
  autoBackups = [],
  onCreateManualBackup,
  onRestoreAutoBackup,
  onDownloadAutoBackup,
  onDeleteAutoBackup,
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
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span>Pontos de Restauração & Backups Automáticos</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
                {autoBackups.length}/6 salvos
              </span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Um ponto de segurança é gravado automaticamente antes de importar JSON, carregar da nuvem, resetar a semana ou limpar tudo.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateManualBackup}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-200 border border-emerald-400/45 transition-colors"
          >
            + Criar Snapshot Agora
          </button>
        </div>

        {autoBackups.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 px-4 py-4 text-xs text-zinc-400">
            Nenhum ponto de restauração salvo ainda. Clique em <strong className="text-zinc-200">+ Criar Snapshot Agora</strong> ou faça qualquer importação/reset para gravar automaticamente.
          </div>
        ) : (
          <div className="space-y-2">
            {autoBackups.map((bkp) => (
              <div
                key={bkp.id}
                className="rounded-xl border border-zinc-800/90 bg-zinc-950/75 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-zinc-100">{bkp.reason}</span>
                    <span className="text-[11px] font-mono text-zinc-400">
                      {formatBackupDate(bkp.createdAt)}
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-400 font-mono">
                    {bkp.summary?.configuredChars ?? 0} build(s) configurada(s) •{' '}
                    {bkp.summary?.totalWeeklyChecks ?? 0} check(s) semanais
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onRestoreAutoBackup(bkp)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600/25 hover:bg-indigo-600/35 text-indigo-200 border border-indigo-400/50 transition-colors"
                  >
                    Restaurar
                  </button>
                  <button
                    type="button"
                    onClick={() => onDownloadAutoBackup(bkp)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 transition-colors"
                    title="Baixar este ponto de restauração como JSON"
                  >
                    JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteAutoBackup(bkp.id)}
                    className="px-2 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-200 border border-zinc-800 hover:border-rose-500/40 transition-colors"
                    title="Remover este ponto de restauração"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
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
