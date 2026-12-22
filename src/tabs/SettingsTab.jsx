import { ShareSettings } from '../components/ShareImages';
import { BackupTools } from '../components/BackupTools';
import { SYNC_DELAYS } from '../utils/storage';
import React from 'react';
import { SETTINGS } from '../utils/interface';
import { Appearance, DashboardSettings, RosterSettings } from '../components/InterfaceSettings';
import { VoidFragmentSettings } from '../components/VoidFragmentSettings';
import { EquipmentPreferences } from '../components/EquipmentPreferences';

const CREDITS_LIST = [
  {
    name: 'KOG Games — Tabela Oficial de Taxas (tableUID 510)',
    role: 'Status de Pedras de Fortificação (+0 até +18) e propriedades especiais de pedras.',
    url: 'https://koggames.com/game/grandchaseclassic/ItemRateTable?tableUID=510&lang=br',
  },
  {
    name: 'TheAresius / Runes-BR',
    role: 'Fórmulas oficiais de Runas (multiplicadores por Tier, Raridade, +0..+10 e custos em Pedras Sombrias).',
    url: 'https://github.com/TheAresius/Runes-BR',
  },
  {
    name: 'Total-Attack-BR (Comunidade GC Classic)',
    role: 'Fórmula comunitária de cálculo de Ataque Total (MP, AP e Híbridos) validada in-game.',
    url: 'https://github.com/TheAresius/Total-Attack-BR',
  },
  {
    name: 'Planilha Comunitária de Cartas de Monstro',
    role: 'Catálogo de cartas, slots compatíveis, origens e atributos (incluindo Resistência a Contaminação).',
    url: 'https://docs.google.com/spreadsheets/d/1iKDkkhlRmTGIrOGi51I1evI8-KLraWjRAftJZLhAflM/edit?gid=2032417451#gid=2032417451',
  },
  {
    name: 'Grand Chase Classic (KOG) & Levantamento In-Game',
    role: 'Assets visuais, status base Lv. 90, pacotes, títulos, Coleção de Heróis de Vermécia, Visual Chase e SR S2–S11.',
    url: null,
  },
];

const TODO_GROUPS = [
  {
    title: 'Equipamentos (Status Base pendentes)',
    badge: '3 peças',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    items: [
      'Cota dos Guardiões Dimensionais — aguardando print oficial dos status base.',
      'Calças dos Guardiões Dimensionais — aguardando print oficial dos status base.',
      'Sapatos dos Guardiões Dimensionais — aguardando print oficial dos status base.',
    ],
  },
  {
    title: 'Brincos & Piercings',
    badge: 'Parcial',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/35',
    items: [
      'Brinco da Dimensão Enfraquecida (Raro) e Brinco de Harkyon — aguardando prints oficiais.',
      'Piercing da Dimensão Enfraquecida — aguardando print oficial.',
      'Conferir propriedades extras do conjunto Outro Mundo da Ordem caso haja variação in-game.',
    ],
  },
  {
    title: 'Anéis',
    badge: 'Parcial',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
    items: [
      'Completar status e propriedades dos anéis que ainda não tiveram print enviado (ex.: anéis raros/eventos antigos).',
    ],
  },
  {
    title: 'Visuais (Sistema de Recompensas & Loja)',
    badge: 'S2–S11 prontos',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    items: [
      'Adicionar temporadas restantes além do SR 2ª até 11ª Temporada (ex.: 1ª Temporada e 12ª+ Temporadas).',
      'Catalogar peças dos slots visuais de Colar Visual e Tornozeleira Visual.',
    ],
  },
  {
    title: 'Outros / Futuro',
    badge: 'Ideias',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35',
    items: [
      'Imagens individuais de Mascotes (atualmente usa o status universal ATQ +26 / DEF +28 / HP +28).',
      'Novos pacotes ou cartas futuras do jogo — enquanto não entram no catálogo, use "✨ Criar item personalizado" no seletor de equipamento ou "Carta Customizada".',
    ],
  },
];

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
  section, setSection, uiPrefs, setUiPrefs,
  saveData,
  orderedCharacters,
  onVoidSettingsChange,
  onEquipmentPrefsChange,
  nextResetCountdown,
  onResetOrder,
  onRequestWeeklyReset,
  onExportJson,
  onTriggerImportJson,
  onRequestWipe,
  backupTools,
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
}) {
  const update = patch => setUiPrefs(prev => ({ ...prev, ...patch }));
  return (
    <div className="space-y-4">
      <nav className="flex flex-wrap gap-1 rounded-xl border border-zinc-800 bg-[#0d1320] p-1">
        {Object.entries(SETTINGS).map(([id, label]) => (
          <button type="button" key={id} onClick={() => setSection(id)} aria-pressed={section === id}
            className="rounded-lg px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 aria-pressed:bg-indigo-600 aria-pressed:text-white">
            {label}
          </button>
        ))}
      </nav>
      {section === 'sharing' && <ShareSettings />}
      {section === 'appearance' && <Appearance prefs={uiPrefs} update={update} />}
      {section === 'characters' && <RosterSettings prefs={uiPrefs} update={update} characters={orderedCharacters} data={saveData} />}
      {section === 'dashboard' && <DashboardSettings prefs={uiPrefs} update={update} />}
      {section === 'equipment' && <EquipmentPreferences prefs={saveData.equipmentPrefs} onChange={onEquipmentPrefsChange} />}
      {section === 'void' && <VoidFragmentSettings data={saveData} characters={orderedCharacters} onChange={onVoidSettingsChange} />}
      {section === 'data' && <div className="grid items-start gap-5 xl:grid-cols-2">
        <BackupTools data={saveData} backups={autoBackups} {...backupTools} />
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
                O tracker salva uma cópia local antes de ações em lote, importações, restaurações, carregamentos da nuvem, resets semanais e limpeza da conta.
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
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-200 border border-zinc-800 hover:border-rose-500/40 transition-colors"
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

          <label className="block text-xs text-zinc-300">Sincronizar após a última alteração
            <select className="ml-2 rounded-lg border border-zinc-700 bg-zinc-950 p-2" value={cloudConfig.intervalMs}
              onChange={e => setCloudConfig(prev => ({ ...prev, intervalMs: Number(e.target.value) }))}>
              {SYNC_DELAYS.map(ms => <option key={ms} value={ms}>
                {ms >= 60000 ? ms / 60000 + ' min' : (ms / 1000).toLocaleString('pt-BR') + ' s'}
              </option>)}
            </select>
          </label>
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

      </div>}
      {section === 'about' && <div className="grid items-start gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800/90 bg-[#111827] p-5 space-y-3.5">
          <div>
            <h2 className="text-base font-bold text-white">Créditos & Agradecimentos</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Fontes oficiais e projetos da comunidade que tornaram os cálculos e catálogos possíveis.
            </p>
          </div>

          <div className="space-y-2">
            {CREDITS_LIST.map((credit) => (
              <div
                key={credit.name}
                className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 px-3.5 py-2.5 space-y-0.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-indigo-200">{credit.name}</span>
                  {credit.url && (
                    <a
                      href={credit.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-semibold text-sky-300 hover:text-sky-200 underline underline-offset-2"
                    >
                      Abrir fonte ↗
                    </a>
                  )}
                </div>
                <p className="text-xs text-zinc-400">{credit.role}</p>
              </div>
            ))}
          </div>
        </div>
      {/* Pendências do projeto */}
      <div className="rounded-2xl border border-zinc-800/90 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span>📋 To-Do — O que ainda falta completar</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Itens, status e catálogos pendentes de levantamento in-game ou futuras atualizações.
            </p>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/35">
            Em evolução
          </span>
        </div>

        <div className="space-y-3">
          {TODO_GROUPS.map((group) => (
            <div
              key={group.title}
              className="rounded-xl border border-zinc-800/85 bg-zinc-950/70 p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
                  {group.title}
                </h3>
                <span
                  className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border shrink-0 ${group.badgeClass}`}
                >
                  {group.badge}
                </span>
              </div>
              <ul className="space-y-1.5">
                {group.items.map((text) => (
                  <li key={text} className="flex items-start gap-2 text-xs text-zinc-300 leading-relaxed">
                    <span className="text-amber-400 mt-0.5 shrink-0">○</span>
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      </div>}
    </div>
  );
}
