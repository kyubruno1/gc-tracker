import { readBuildHash } from './utils/buildLink';
import { requireAccount, restoreCharacter } from './utils/characterBackup';
import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/layout/Header';
import { InterfaceContext } from './components/InterfaceContext';
import { THEMES, themeVars } from './utils/interface';
import { applyVoidCredits } from './utils/voidFragments';
import { recordAttack } from './utils/attackHistory';
import { SummaryDashboard } from './components/layout/SummaryDashboard';
import { CloudTutorialModal } from './components/modals/CloudTutorialModal';
import { ConfirmModal } from './components/ui/ConfirmModal';
import { CHARACTERS, HEADER_POWER_FILTERS } from './constants/characters';
import {
  ACCOUNT_SUBTABS,
  D1_STEPS,
  D2_STEPS,
  PROGRESSION_SUBTABS,
  VOID_SUBTABS,
  WEEKLY_COLUMNS,
} from './constants/gameData';
import { STORAGE_KEY, UI_PREFS_KEY, WEEKLY_CRITERIA_KEY } from './constants/storage';
import { useCloudSync } from './hooks/useCloudSync';
import { useDragReorder } from './hooks/useDragReorder';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { WeeklyTab } from './tabs/WeeklyTab';

const AttackHistoryTab = lazy(() => import('./tabs/AttackHistoryTab'));
const AccountOverviewTab = lazy(() =>
  import('./tabs/AccountOverviewTab').then((m) => ({ default: m.AccountOverviewTab }))
);
const AwakeningTab = lazy(() =>
  import('./tabs/AwakeningTab').then((m) => ({ default: m.AwakeningTab }))
);
const CHARACTER_FIELDS = {
  notes: 'notas',
  weekly: 'semanais', favorite: 'favorito', equipment: 'equipamentos', visual: 'visuais',
  title: 'título', pet: 'mascote', awakening: 'despertar', chasePoints: 'Chase',
  runeItems: 'runas', voidSet: 'armadura do Vazio', voidAcc: 'acessórios do Vazio',
  voidCalc: 'fragmentos', milestones: 'marcos', earrings: 'brincos', buildProfiles: 'perfis',
};

const CharactersTab = lazy(() =>
  import('./tabs/CharactersTab').then((m) => ({ default: m.CharactersTab }))
);
const CollectionsTab = lazy(() =>
  import('./tabs/CollectionsTab').then((m) => ({ default: m.CollectionsTab }))
);
const EarringsTab = lazy(() =>
  import('./tabs/EarringsTab').then((m) => ({ default: m.EarringsTab }))
);
const MilestonesTab = lazy(() =>
  import('./tabs/MilestonesTab').then((m) => ({ default: m.MilestonesTab }))
);
const RunesTab = lazy(() => import('./tabs/RunesTab').then((m) => ({ default: m.RunesTab })));
const SettingsTab = lazy(() =>
  import('./tabs/SettingsTab').then((m) => ({ default: m.SettingsTab }))
);
const VoidAccTab = lazy(() =>
  import('./tabs/VoidAccTab').then((m) => ({ default: m.VoidAccTab }))
);
const VoidCalcTab = lazy(() =>
  import('./tabs/VoidCalcTab').then((m) => ({ default: m.VoidCalcTab }))
);
const VoidSetTab = lazy(() =>
  import('./tabs/VoidSetTab').then((m) => ({ default: m.VoidSetTab }))
);
const QuickSearchModal = lazy(() =>
  import('./components/modals/QuickSearchModal').then((m) => ({ default: m.QuickSearchModal }))
);
import {
  calculateAwakeningWeeksRemaining,
  computeAccountSummary,
  formatAccountSummaryText,
  isWeeklyCompleteForChar,
  resolveCharacterPower,
} from './utils/calculations';
import {
  formatCountdown,
  getLatestWednesdayResetMs,
  getNextWednesdayResetMs,
} from './utils/dateReset';
import {
  applyWeeklyResetToData,
  createDefaultAccountCollections,
  createEmptyCharacterState,
  createInitialData,
  deleteAutoBackup,
  loadAutoBackups,
  loadInitialState,
  loadUiPrefs,
  loadWeeklyCriteria,
  sanitizeImportedData,
  saveAutoBackup,
} from './utils/storage';

/**
 * Grand Chase Character Progression Tracker
 * - Automatic Wednesday 03:00 BRT (UTC-3) weekly reset
 * - Reliable localStorage persistence + JSON Export/Import + Optional Cloud Sync (JSONBin.io)
 * - Synchronized state across tabs (Conta, Semanais, Vazio, Progressão, Configuração)
 */
export default function App() {
  const [saveData, commitData] = useState(loadInitialState);
  const [weeklyCriteria, setWeeklyCriteria] = useState(loadWeeklyCriteria);
  const [undoSnapshot, setUndoSnapshot] = useState(null);
  const [uiPrefs, setUiPrefs] = useState(loadUiPrefs);
  const [showCloudTutorial, setShowCloudTutorial] = useState(false);
  const [showWipeConfirm, setShowWipeConfirm] = useState(false);
  const [showWeeklyResetConfirm, setShowWeeklyResetConfirm] = useState(false);
  const [showBulkClearConfirm, setShowBulkClearConfirm] = useState(false);
  const [showQuickSearch, setShowQuickSearch] = useState(false);
  const [autoBackups, setAutoBackups] = useState(loadAutoBackups);
  const [initialTab, initialSub] = (uiPrefs.home === 'last' ? uiPrefs.lastRoute : uiPrefs.home).split('/');
  const [activeTab, setActiveTab] = useState(initialTab);
  const [accountSubTab, setAccountSubTab] = useState(initialTab === 'account' ? initialSub : 'characters');
  const [voidSubTab, setVoidSubTab] = useState(initialTab === 'void' ? initialSub : 'voidCalc');
  const [progressionSubTab, setProgressionSubTab] = useState(initialTab === 'progression' ? initialSub : 'milestones');
  const [settingsTab, setSettingsTab] = useState(initialTab === 'settings' ? initialSub : 'appearance');
  const [focusCharId, setFocusCharId] = useState(uiPrefs.remember ? uiPrefs.lastChar : null);
  const sub = { account: accountSubTab, void: voidSubTab, progression: progressionSubTab, settings: settingsTab }[activeTab];
  const route = sub ? activeTab + '/' + sub : activeTab;
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyPendingWeekly, setOnlyPendingWeekly] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [powerFilter, setPowerFilter] = useState('all');
  const [sortCriteria, setSortCriteria] = useState('custom');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [bannerMsg, setBannerMsg] = useState(null);

  const fileInputRef = useRef(null);
  const searchInputRef = useRef(null);

  const showBanner = useCallback((msg, snapshot = null) => {
    setBannerMsg(msg);
    setUndoSnapshot(snapshot);
  }, []);

  const latest = useRef(saveData);
  const [future, setFuture] = useState([]);
  const [history, setHistory] = useState([]);
  const [backupError, setBackupError] = useState(false);
  const recordAutoBackup = useCallback((data, reason) => {
    const entries = saveAutoBackup(data, reason);
    setBackupError(!entries.length);
    if (entries.length) setAutoBackups(entries);
    return entries.length > 0;
  }, []);

  const setSaveData = useCallback((updater, label = 'Ordem dos personagens', bulk = false) => {
    const before = latest.current;
    const next = typeof updater === 'function' ? updater(before) : updater;
    if (next === before) return;
    setFuture([]);
    if (typeof label === 'function') label = label(before, next);
    if (bulk) recordAutoBackup(before, 'Antes de ' + (label || 'reset semanal'));
    if (label) {
      const entry = { before, label, time: Date.now() };
      setHistory(items => [entry, ...items].slice(0, 30));
    } else {
      setHistory([]);
    }
    setUndoSnapshot(null);
    latest.current = next;
    commitData(next);
  }, [recordAutoBackup]);

  const handleUndoLastAction = () => {
    if (!history.length || latest.current !== saveData) return;
    const { before, label } = history[0];
    setFuture(items => [{ ...history[0], after: saveData }, ...items]);
    latest.current = before;
    commitData(before);
    setHistory(items => items.slice(1));
    showBanner('Alteração desfeita — ' + label);
  };

  const handleRedo = () => {
    if (!future.length || latest.current !== saveData) return;
    const { after, ...entry } = future[0];
    latest.current = after;
    commitData(after);
    setFuture(items => items.slice(1));
    setHistory(items => [entry, ...items]);
    showBanner('Alteração refeita — ' + entry.label);
  };

  const { cloudConfig, setCloudConfig, cloudBusy, pushToCloud, pullFromCloud } = useCloudSync({
    saveData,
    setSaveData,
    showBanner,
    onBeforePull: (snapshot) => recordAutoBackup(snapshot, 'Antes de carregar da nuvem'),
  });

  const drag = useDragReorder(setSaveData);

  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    onlyPendingWeekly ||
    onlyFavorites ||
    powerFilter !== 'all' ||
    sortCriteria !== 'custom';

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setOnlyPendingWeekly(false);
    setOnlyFavorites(false);
    setPowerFilter('all');
    setSortCriteria('custom');
  }, []);

  const modals = useMemo(
    () => [
      { open: showQuickSearch, close: () => setShowQuickSearch(false) },
      { open: showWipeConfirm, close: () => setShowWipeConfirm(false) },
      { open: showWeeklyResetConfirm, close: () => setShowWeeklyResetConfirm(false) },
      { open: showBulkClearConfirm, close: () => setShowBulkClearConfirm(false) },
      { open: showCloudTutorial, close: () => setShowCloudTutorial(false) },
    ],
    [showQuickSearch, showWipeConfirm, showWeeklyResetConfirm, showBulkClearConfirm, showCloudTutorial]
  );

  useKeyboardShortcuts({
    onUndo: handleUndoLastAction,
    onRedo: handleRedo,
    searchInputRef,
    modals,
    hasActiveFilter,
    clearFilters,
    setActiveTab,
    onToggleQuickSearch: () => setShowQuickSearch((v) => !v),
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch (err) {
      console.warn('Erro ao salvar no localStorage:', err);
    }
  }, [saveData]);

  useEffect(() => {
    try {
      window.localStorage.setItem(UI_PREFS_KEY, JSON.stringify({
        ...uiPrefs, lastRoute: route, lastChar: uiPrefs.remember ? focusCharId : null,
      }));
    } catch {
      // ignora
    }
  }, [uiPrefs, route, focusCharId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WEEKLY_CRITERIA_KEY, JSON.stringify(weeklyCriteria));
    } catch {
      // ignora
    }
  }, [weeklyCriteria]);

  useEffect(() => {
    const interval = setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      const latestReset = getLatestWednesdayResetMs(current);
      setSaveData((prev) => {
        if (latestReset > prev.lastWeeklyResetMs) {
          return applyWeeklyResetToData(prev, latestReset, current);
        }
        return recordAttack(prev, current);
      }, null, latestReset > latest.current.lastWeeklyResetMs);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const orderedCharacters = useMemo(() => {
    const map = new Map(CHARACTERS.map((c) => [c.id, c]));
    const list = [];
    for (const id of saveData.characterOrder || []) {
      if (map.has(id)) list.push(map.get(id));
    }
    for (const c of CHARACTERS) {
      if (!list.some((item) => item.id === c.id)) list.push(c);
    }
    return list;
  }, [saveData.characterOrder]);

  const visible = useMemo(() => orderedCharacters.filter(c => !uiPrefs.hidden.includes(c.id)), [orderedCharacters, uiPrefs.hidden]);
  const counted = useMemo(() => orderedCharacters.filter(c => !uiPrefs.excluded.includes(c.id)), [orderedCharacters, uiPrefs.excluded]);
  const accountSummary = useMemo(
    () =>
      computeAccountSummary(
        counted,
        saveData.characters,
        weeklyCriteria,
        saveData.accountCollections
      ),
    [counted, saveData.characters, weeklyCriteria, saveData.accountCollections]
  );

  const accountSummaryText = useMemo(
    () => formatAccountSummaryText(accountSummary, counted.length),
    [accountSummary, counted.length]
  );

  const filteredCharacters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const activePowerFilterObj = HEADER_POWER_FILTERS.find((pf) => pf.id === powerFilter);

    const list = visible.filter((c) => {
      const st = saveData.characters[c.id] || createEmptyCharacterState();
      if (q && !c.name.toLowerCase().includes(q)) return false;
      if (onlyFavorites && !st.favorite) return false;
      if (onlyPendingWeekly && isWeeklyCompleteForChar(st.weekly, weeklyCriteria)) return false;
      if (activePowerFilterObj && activePowerFilterObj.minK > 0) {
        const power = resolveCharacterPower(
          st,
          c.resourceType || 'MP',
          saveData.accountCollections,
          saveData.characters
        );
        if (power.powerK < activePowerFilterObj.minK) return false;
      }
      return true;
    });

    if (sortCriteria === 'custom') return list;

    return [...list].sort((a, b) => {
      const stA = saveData.characters[a.id] || createEmptyCharacterState();
      const stB = saveData.characters[b.id] || createEmptyCharacterState();

      if (sortCriteria === 'power_desc') {
        const pA = resolveCharacterPower(
          stA,
          a.resourceType || 'MP',
          saveData.accountCollections,
          saveData.characters
        );
        const pB = resolveCharacterPower(
          stB,
          b.resourceType || 'MP',
          saveData.accountCollections,
          saveData.characters
        );
        const scoreA = pA.isAuto ? pA.totalAttack : pA.powerK * 1000;
        const scoreB = pB.isAuto ? pB.totalAttack : pB.powerK * 1000;
        return scoreB - scoreA;
      }

      if (sortCriteria === 'weekly_pending') {
        const doneA = isWeeklyCompleteForChar(stA.weekly, weeklyCriteria) ? 1 : 0;
        const doneB = isWeeklyCompleteForChar(stB.weekly, weeklyCriteria) ? 1 : 0;
        if (doneA !== doneB) return doneA - doneB;
        const countA = WEEKLY_COLUMNS.filter((col) => Boolean(stA.weekly?.[col.key])).length;
        const countB = WEEKLY_COLUMNS.filter((col) => Boolean(stB.weekly?.[col.key])).length;
        return countA - countB;
      }

      if (sortCriteria === 'awakening_weeks') {
        const wA =
          calculateAwakeningWeeksRemaining(D1_STEPS, stA.awakening?.d1Checks || []) +
          calculateAwakeningWeeksRemaining(D2_STEPS, stA.awakening?.d2Checks || []);
        const wB =
          calculateAwakeningWeeksRemaining(D1_STEPS, stB.awakening?.d1Checks || []) +
          calculateAwakeningWeeksRemaining(D2_STEPS, stB.awakening?.d2Checks || []);
        return (wA === 0 ? 9999 : wA) - (wB === 0 ? 9999 : wB);
      }

      return 0;
    });
  }, [
    visible,
    saveData.characters,
    saveData.accountCollections,
    weeklyCriteria,
    searchQuery,
    onlyFavorites,
    onlyPendingWeekly,
    powerFilter,
    sortCriteria,
  ]);

  const updateCharacter = (charId, updater, bulk = false) => {
    setSaveData((prev) => {
      const currentChar = prev.characters[charId] || createEmptyCharacterState();
      const nextChar = typeof updater === 'function' ? updater(currentChar) : { ...currentChar, ...updater };
      return {
        ...prev,
        characters: {
          ...prev.characters,
          [charId]: applyVoidCredits(prev, charId, nextChar),
        },
      };
    }, (before, after) => {
      const name = CHARACTERS.find(c => c.id === charId)?.name || charId;
      const character = after.characters[charId];
      const field = Object.keys(CHARACTER_FIELDS).find(key => character[key] !== before.characters[charId]?.[key]);
      return name + ' — ' + (CHARACTER_FIELDS[field] || 'progresso') + (bulk ? ' em lote' : '');
    }, bulk);
  };

  const toggleCharacterFavorite = (charId) => {
    updateCharacter(charId, (prev) => ({ ...prev, favorite: !prev.favorite }));
  };

  const setCharacterPowerRange = (charId, nextRange) => {
    updateCharacter(charId, (prev) => ({ ...prev, powerRange: nextRange }));
  };

  const toggleWeeklyCriterion = (key) => {
    setWeeklyCriteria((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      const hasAny = WEEKLY_COLUMNS.some((c) => next[c.key]);
      if (!hasAny) {
        showBanner('Pelo menos 1 missão deve ficar ativa como critério; mantendo a seleção atual.');
        return prev;
      }
      return next;
    });
  };

  const handleBulkCompleteDisplayedWeekly = () => {
    if (filteredCharacters.length === 0) return;
    const snapshot = saveData;
    const targetIds = new Set(filteredCharacters.map((c) => c.id));
    setSaveData((prev) => {
      const nextCharacters = { ...prev.characters };
      for (const c of CHARACTERS) {
        if (!targetIds.has(c.id)) continue;
        const cur = nextCharacters[c.id] || createEmptyCharacterState();
        nextCharacters[c.id] = applyVoidCredits(prev, c.id, {
          ...cur,
          weekly: {
            furnace: true,
            altar: true,
            tower: true,
            voidArmor: true,
            voidAcc: true,
            abyssPath: true,
          },
          epicDungeon: { furnace: true, altar: true, tower: true },
        });
      }
      return { ...prev, characters: nextCharacters };
    }, 'concluir semanais', true);
    showBanner(
      `Semanais marcadas como concluídas em lote para ${filteredCharacters.length} personagem(ns) exibido(s).`,
      snapshot
    );
  };

  const handleBulkClearDisplayedWeekly = () => {
    if (filteredCharacters.length === 0) return;
    const snapshot = saveData;
    recordAutoBackup(snapshot, 'Antes de limpar semanais em lote');
    const targetIds = new Set(filteredCharacters.map((c) => c.id));
    setSaveData((prev) => {
      const nextCharacters = { ...prev.characters };
      for (const c of CHARACTERS) {
        if (!targetIds.has(c.id)) continue;
        const cur = nextCharacters[c.id] || createEmptyCharacterState();
        nextCharacters[c.id] = applyVoidCredits(prev, c.id, {
          ...cur,
          weekly: {
            furnace: false,
            altar: false,
            tower: false,
            voidArmor: false,
            voidAcc: false,
            abyssPath: false,
          },
          epicDungeon: { furnace: false, altar: false, tower: false },
        });
      }
      return { ...prev, characters: nextCharacters };
    }, 'Limpar semanais');
    showBanner(
      `Semanais limpas em lote para ${filteredCharacters.length} personagem(ns) exibido(s).`,
      snapshot
    );
  };

  const handleResetOrder = () => {
    const snapshot = saveData;
    setSaveData((prev) => ({
      ...prev,
      characterOrder: CHARACTERS.map((c) => c.id),
    }), 'restaurar ordem', true);
    showBanner('Ordem dos personagens restaurada para a ordem original.', snapshot);
  };

  const handleManualWeeklyReset = () => {
    const snapshot = saveData;
    recordAutoBackup(snapshot, 'Antes do reset semanal manual');
    const latestReset = getLatestWednesdayResetMs(Date.now());
    setSaveData((prev) => applyWeeklyResetToData(prev, Math.max(prev.lastWeeklyResetMs, latestReset)), 'Reset semanal');
    setShowWeeklyResetConfirm(false);
    showBanner('Atividades semanais resetadas manualmente em todos os 25 personagens.', snapshot);
  };

  const downloadJsonData = (dataObj, filename) => {
    const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    try {
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadJsonData(saveData, `gc-tracker-backup-${dateStr}.json`);
      showBanner('Backup JSON exportado com sucesso.');
    } catch (err) {
      showBanner('Erro ao exportar JSON: ' + err.message);
    }
  };

  const handleImportJsonFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const snapshot = latest.current;
        const parsed = JSON.parse(String(ev.target?.result || ''));
        requireAccount(parsed);
        const sanitized = sanitizeImportedData(parsed);
        recordAutoBackup(snapshot, 'Antes de importar JSON');
        setSaveData(sanitized, 'Importar conta');
        showBanner('Dados importados com sucesso.', snapshot);
      } catch (err) {
        showBanner('Arquivo JSON inválido: ' + err.message);
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleWipeAllData = () => {
    const snapshot = saveData;
    recordAutoBackup(snapshot, 'Antes de limpar todos os dados');
    setSaveData(createInitialData(), 'Limpar conta');
    setShowWipeConfirm(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignora
    }
    showBanner('Todos os dados locais foram apagados.', snapshot);
  };

  const handleCreateManualBackup = () => {
    if (!recordAutoBackup(saveData, 'Snapshot manual')) return;
    showBanner('Ponto de restauração manual salvo com sucesso.');
  };

  const handleRestoreAutoBackup = (backupEntry) => {
    if (!backupEntry?.data) return;
    try {
      requireAccount(backupEntry.data);
    } catch (err) {
      showBanner(err.message);
      return;
    }
    const snapshot = saveData;
    recordAutoBackup(snapshot, 'Antes de restaurar snapshot');
    const sanitized = sanitizeImportedData(backupEntry.data);
    setSaveData(sanitized, 'Restaurar conta');
    showBanner(`Ponto de restauração ("${backupEntry.reason}") aplicado com sucesso.`, snapshot);
  };

  const handleDownloadAutoBackup = (backupEntry) => {
    if (!backupEntry?.data) return;
    try {
      const stamp = (backupEntry.createdAt || new Date().toISOString())
        .replace(/[:.]/g, '-')
        .slice(0, 19);
      downloadJsonData(backupEntry.data, `gc-tracker-snapshot-${stamp}.json`);
      showBanner('Snapshot baixado como JSON.');
    } catch (err) {
      showBanner('Erro ao baixar snapshot: ' + err.message);
    }
  };

  const handleDeleteAutoBackup = (backupId) => {
    setAutoBackups((prev) => deleteAutoBackup(backupId, prev));
    showBanner('Ponto de restauração removido.');
  };

  const handleCopyAccountSummary = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(accountSummaryText);
        showBanner('Resumo da conta copiado para a área de transferência!');
        return;
      }
    } catch {
      // Fallback abaixo se clipboard API não estiver disponível
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = accountSummaryText;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      showBanner('Resumo da conta copiado para a área de transferência!');
    } catch (err) {
      showBanner('Não foi possível copiar automaticamente: ' + err.message);
    }
  };

  const nextResetCountdown = formatCountdown(getNextWednesdayResetMs(nowMs) - nowMs);
  const compact = uiPrefs.density !== 'normal';
  const cellPadY = compact ? 'py-1' : 'py-2';
  const activeCriteriaCols = WEEKLY_COLUMNS.filter((col) => Boolean(weeklyCriteria?.[col.key]));
  const effectiveCriteriaCols =
    activeCriteriaCols.length > 0 ? activeCriteriaCols : WEEKLY_COLUMNS;

  const sharedTabProps = {
    filteredCharacters,
    saveData,
    setSaveData: updater => setSaveData(updater, 'editar coluna em lote', true),
    updateCharacter,
    toggleCharacterFavorite,
    showBanner,
    compact,
    cellPadY,
    drag,
  };

  const updateAccountCollections = (updater, bulk = false) => {
    setSaveData((prev) => {
      const current = prev.accountCollections || createDefaultAccountCollections();
      return {
        ...prev,
        accountCollections: updater(current),
      };
    }, 'editar coleções', bulk);
  };

  const handleNavigate = (tab, subTab = null) => {
    setActiveTab(tab);
    if (tab === 'account' && subTab) setAccountSubTab(subTab);
    if (tab === 'void' && subTab) setVoidSubTab(subTab);
    if (tab === 'progression' && subTab) setProgressionSubTab(subTab);
    if (tab === 'settings' && subTab) setSettingsTab(subTab);
  };

  const [incoming, setIncoming] = useState(null);
  useEffect(() => {
    let cancelled = false;
    async function receive() {
      const hash = window.location.hash;
      try {
        const code = readBuildHash(hash);
        if (!code) return;
        const { decodeCharacterBuild } = await import('./utils/buildShare');
        const { characterId } = await decodeCharacterBuild(code);
        if (cancelled || hash !== window.location.hash) return;
        const char = CHARACTERS.find(c => c.id === characterId);
        if (!char) throw new Error();
        if (uiPrefs.hidden.includes(characterId)) {
          showBanner('Para abrir a build, exiba ' + char.name + ' em Configuração → Personagens.');
          return;
        }
        clearFilters();
        setFocusCharId(characterId);
        setAccountSubTab('characters');
        setActiveTab('account');
        setIncoming({ characterId, code });
        window.history.replaceState(window.history.state, '', location.pathname + location.search);
      } catch {
        if (!cancelled) showBanner('Link de build inválido ou corrompido.');
      }
    }
    receive();
    window.addEventListener('hashchange', receive);
    return () => { cancelled = true; window.removeEventListener('hashchange', receive); };
  }, [clearFilters, showBanner, uiPrefs.hidden]);

  const handleQuickSelectCharacter = (charId) => {
    clearFilters();
    setFocusCharId(charId);
    setAccountSubTab('characters');
    setActiveTab('account');
  };

  const emptyRoster = (
    <div className="rounded-xl border border-zinc-800 bg-[#111827] p-8 text-center text-sm text-zinc-400 space-y-2">
      <p>{visible.length ? 'Nenhum personagem corresponde aos filtros selecionados.' : 'Todos os personagens estão ocultos.'}</p>
      <button type="button" onClick={() => {
        clearFilters();
        if (!visible.length) handleNavigate('settings', 'characters');
      }} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600/25 text-indigo-200 border border-indigo-400/50 hover:bg-indigo-600/35">
        {visible.length ? 'Limpar todos os filtros' : 'Escolher personagens visíveis'}
      </button>
    </div>
  );

  return (
    <InterfaceContext.Provider value={uiPrefs}>
    <div data-density={uiPrefs.density} data-custom-theme={uiPrefs.accent !== THEMES.Original || undefined} style={themeVars(uiPrefs.accent)} className="min-h-screen bg-[#090d16] text-zinc-100 flex flex-col">
      <Header
        nextResetCountdown={nextResetCountdown}
        searchInputRef={searchInputRef}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onlyPendingWeekly={onlyPendingWeekly}
        setOnlyPendingWeekly={setOnlyPendingWeekly}
        onlyFavorites={onlyFavorites}
        setOnlyFavorites={setOnlyFavorites}
        favoritesCount={visible.filter(c => saveData.characters[c.id].favorite).length}
        powerFilter={powerFilter}
        setPowerFilter={setPowerFilter}
        sortCriteria={sortCriteria}
        setSortCriteria={setSortCriteria}
        hasActiveFilter={hasActiveFilter}
        clearFilters={clearFilters}
        uiPrefs={uiPrefs}
        setUiPrefs={setUiPrefs}
        fileInputRef={fileInputRef}
        onImportJsonFile={handleImportJsonFile}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        filteredCount={filteredCharacters.length}
        visibleCount={visible.length}
        onBulkCompleteWeekly={handleBulkCompleteDisplayedWeekly}
        onRequestBulkClearWeekly={() => setShowBulkClearConfirm(true)}
        onOpenQuickSearch={() => setShowQuickSearch(true)}
      />

      {uiPrefs.showDashboard && uiPrefs.cards.length > 0 && (
        <SummaryDashboard
          cards={uiPrefs.cards}
          characters={counted}
          saveData={saveData}
          accountSummary={accountSummary}
          totalCharacters={counted.length}
          onlyPendingWeekly={onlyPendingWeekly}
          setOnlyPendingWeekly={setOnlyPendingWeekly}
          onlyFavorites={onlyFavorites}
          setOnlyFavorites={setOnlyFavorites}
          onNavigate={handleNavigate}
        />
      )}

      {backupError && <p role="alert" className="p-2 text-amber-300">Não foi possível salvar o backup local. Libere espaço e exporte seus dados.</p>}
      {bannerMsg && (
        <div className="max-w-[1640px] w-full mx-auto px-3 sm:px-6 pt-3">
          <div className="flex items-center justify-between gap-3 bg-indigo-950/50 border border-indigo-500/35 text-indigo-100 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm">
            <span>{bannerMsg}</span>
            <div className="flex items-center gap-2 shrink-0">
              {undoSnapshot && history[0]?.before === undoSnapshot && (
                <button
                  type="button"
                  onClick={handleUndoLastAction}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/50 transition-colors"
                >
                  Desfazer
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setBannerMsg(null);
                  setUndoSnapshot(null);
                }}
                className="text-indigo-300 hover:text-white font-bold px-1.5"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-[1640px] w-full mx-auto px-3 sm:px-6 py-4 flex-1">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-zinc-800/80 bg-[#111827]/80 p-10 text-center text-sm text-zinc-400">
              Carregando aba...
            </div>
          }
        >
        {activeTab === 'settings' ? (
          <SettingsTab
            section={settingsTab}
            setSection={setSettingsTab}
            uiPrefs={uiPrefs}
            setUiPrefs={setUiPrefs}
            saveData={saveData}
            orderedCharacters={orderedCharacters}
            onVoidSettingsChange={(voidSettings, bulk = false) => setSaveData(prev => ({ ...prev, voidSettings }), 'configurar Vazio', bulk)}
            onEquipmentPrefsChange={equipmentPrefs => setSaveData(prev => ({ ...prev, equipmentPrefs }), 'Preferências de equipamentos')}
            nextResetCountdown={nextResetCountdown}
            onResetOrder={handleResetOrder}
            onRequestWeeklyReset={() => setShowWeeklyResetConfirm(true)}
            onExportJson={handleExportJson}
            onTriggerImportJson={() => fileInputRef.current?.click()}
            onRequestWipe={() => setShowWipeConfirm(true)}
            autoBackups={autoBackups}
            backupTools={{ history, onRedo: future.length ? handleRedo : undefined, onUndo: handleUndoLastAction, downloadJsonData,
              onRestore: (raw, char) => {
                setSaveData(prev => restoreCharacter(prev, raw, char.id), 'restaurar ' + char.name, true);
                showBanner(char.name + ' restaurado com sucesso.', saveData);
              },
            }}
            onCreateManualBackup={handleCreateManualBackup}
            onRestoreAutoBackup={handleRestoreAutoBackup}
            onDownloadAutoBackup={handleDownloadAutoBackup}
            onDeleteAutoBackup={handleDeleteAutoBackup}
            cloudConfig={cloudConfig}
            setCloudConfig={setCloudConfig}
            cloudBusy={cloudBusy}
            onPullFromCloud={pullFromCloud}
            onPushToCloud={() => pushToCloud(saveData, { silent: false })}
            onOpenCloudTutorial={() => setShowCloudTutorial(true)}
            accountSummaryText={accountSummaryText}
            onCopyAccountSummary={handleCopyAccountSummary}
          />
        ) : activeTab === 'account' ? (
          <div className="space-y-3">
            <div className="inline-flex flex-wrap items-center gap-1 bg-[#0d1320] p-1 rounded-xl border border-zinc-800/90">
              {ACCOUNT_SUBTABS.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setAccountSubTab(sub.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                    accountSubTab === sub.id
                      ? 'bg-indigo-600 text-white border-indigo-400/70 shadow-sm shadow-indigo-600/30'
                      : 'bg-transparent text-zinc-400 border-transparent hover:text-zinc-100 hover:bg-zinc-800/60'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {accountSubTab === 'overview' ? (
              <AccountOverviewTab
                orderedCharacters={counted}
                hidden={uiPrefs.hidden}
                charactersState={saveData.characters}
                accountCollections={saveData.accountCollections}
                weeklyCriteria={weeklyCriteria}
                onSelectCharacter={handleQuickSelectCharacter}
              />
            ) : accountSubTab === 'characters' || accountSubTab === 'chase' ? (
              filteredCharacters.length === 0 ? (
                emptyRoster
              ) : (
                <CharactersTab
                  {...sharedTabProps}
                  incoming={incoming}
                  onDismissIncoming={() => setIncoming(null)}
                  focusCharId={focusCharId}
                  onCharacterChange={setFocusCharId}
                  forcedSubTab={accountSubTab === 'chase' ? 'chase' : null}
                  onUpdateChaseAccount={(patch) =>
                    updateAccountCollections((prev) => ({
                      ...prev,
                      chase: {
                        ...(prev.chase || { level: 0, extraPoints: 0 }),
                        ...patch,
                      },
                    }))
                  }
                  onApplyChaseToAll={(allocations) => {
                    setSaveData((prev) => {
                      const nextChars = { ...prev.characters };
                      for (const id of Object.keys(nextChars)) {
                        nextChars[id] = {
                          ...nextChars[id],
                          chasePoints: { ...allocations },
                        };
                      }
                      return { ...prev, characters: nextChars };
                    }, 'aplicar Chase a todos', true);
                  }}
                />
              )
            ) : (
              <CollectionsTab
                visibleCharacters={visible}
                charactersState={saveData.characters}
                accountCollections={saveData.accountCollections}
                onUpdateCollections={updateAccountCollections}
                forcedSubTab={accountSubTab}
              />
            )}
          </div>
        ) : filteredCharacters.length === 0 ? (
          emptyRoster
        ) : (
          <>
            {activeTab === 'weekly' && (
              <WeeklyTab
                {...sharedTabProps}
                weeklyCriteria={weeklyCriteria}
                setWeeklyCriteria={setWeeklyCriteria}
                toggleWeeklyCriterion={toggleWeeklyCriterion}
                effectiveCriteriaCols={effectiveCriteriaCols}
              />
            )}

            {activeTab === 'void' && (
              <div className="space-y-3">
                <div className="inline-flex flex-wrap items-center gap-1 bg-[#0d1320] p-1 rounded-xl border border-zinc-800/90">
                  {VOID_SUBTABS.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setVoidSubTab(sub.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                        voidSubTab === sub.id
                          ? 'bg-indigo-600 text-white border-indigo-400/70 shadow-sm shadow-indigo-600/30'
                          : 'bg-transparent text-zinc-400 border-transparent hover:text-zinc-100 hover:bg-zinc-800/60'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                {voidSubTab === 'voidCalc' && <VoidCalcTab {...sharedTabProps} />}
                {voidSubTab === 'voidSet' && <VoidSetTab {...sharedTabProps} />}
                {voidSubTab === 'voidAcc' && <VoidAccTab {...sharedTabProps} />}
              </div>
            )}

            {activeTab === 'progression' && (
              <div className="space-y-3">
                <div className="inline-flex flex-wrap items-center gap-1 bg-[#0d1320] p-1 rounded-xl border border-zinc-800/90">
                  {PROGRESSION_SUBTABS.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setProgressionSubTab(sub.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                        progressionSubTab === sub.id
                          ? 'bg-indigo-600 text-white border-indigo-400/70 shadow-sm shadow-indigo-600/30'
                          : 'bg-transparent text-zinc-400 border-transparent hover:text-zinc-100 hover:bg-zinc-800/60'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                {progressionSubTab === 'milestones' && (
                  <MilestonesTab
                    {...sharedTabProps}
                    setCharacterPowerRange={setCharacterPowerRange}
                    onOpenCharactersTab={(charId) => {
                      setFocusCharId(charId);
                      setAccountSubTab('characters');
                      setActiveTab('account');
                    }}
                  />
                )}
                {progressionSubTab === 'attackHistory' && (
                  <AttackHistoryTab saveData={saveData} filteredCharacters={filteredCharacters} excluded={uiPrefs.excluded} />
                )}
                {progressionSubTab === 'awakening' && <AwakeningTab {...sharedTabProps} />}
                {progressionSubTab === 'earrings' && <EarringsTab {...sharedTabProps} />}
                {progressionSubTab === 'runes' && <RunesTab {...sharedTabProps} />}
              </div>
            )}
          </>
        )}
        </Suspense>
      </main>

      <footer className="border-t border-zinc-800/80 bg-[#0d1320] py-3 px-4 text-center text-xs text-zinc-500">
        Arraste qualquer linha de personagem para reordenar • Atalhos:{' '}
        <span className="font-mono text-zinc-400">Ctrl+K</span> busca rápida,{' '}
        <span className="font-mono text-zinc-400">/</span> filtrar,{' '}
        <span className="font-mono text-zinc-400">1-5</span> abas,{' '}
        <span className="font-mono text-zinc-400">Esc</span> limpar • Dados salvos automaticamente no navegador
      </footer>

      <Suspense fallback={null}>
        {showQuickSearch && (
          <QuickSearchModal
            characters={visible}
            open={showQuickSearch}
            onClose={() => setShowQuickSearch(false)}
            saveData={saveData}
            onNavigate={handleNavigate}
            onSelectCharacter={handleQuickSelectCharacter}
          />
        )}
      </Suspense>

      <ConfirmModal
        open={showWeeklyResetConfirm}
        title="Confirmar Reset Semanal"
        confirmLabel="Confirmar Reset Semanal"
        onCancel={() => setShowWeeklyResetConfirm(false)}
        onConfirm={handleManualWeeklyReset}
      >
        <p>
          Isso vai desmarcar todas as missões semanais e masmorras épicas dos{' '}
          <strong>25 personagens</strong> agora.
        </p>
        <p className="text-zinc-400 text-xs">
          Se fizer por engano, você ainda poderá clicar em <strong>Desfazer</strong> no aviso após confirmar.
        </p>
      </ConfirmModal>

      <ConfirmModal
        open={showBulkClearConfirm}
        title="Confirmar Limpeza da Semana"
        confirmLabel="Limpar Semana"
        onCancel={() => setShowBulkClearConfirm(false)}
        onConfirm={() => {
          setShowBulkClearConfirm(false);
          handleBulkClearDisplayedWeekly();
        }}
      >
        <p>
          Isso vai desmarcar todas as missões semanais dos{' '}
          <strong>{filteredCharacters.length} personagem(ns)</strong> exibidos na lista atual.
        </p>
        <p className="text-zinc-400 text-xs">
          Se fizer por engano, você ainda poderá clicar em <strong>Desfazer</strong> no aviso após confirmar.
        </p>
      </ConfirmModal>

      <ConfirmModal
        open={showWipeConfirm}
        title="Confirmar Limpeza Total"
        titleClass="text-rose-200"
        confirmLabel="Sim, Limpar Tudo"
        confirmClass="bg-rose-600 hover:bg-rose-500 text-white"
        onCancel={() => setShowWipeConfirm(false)}
        onConfirm={handleWipeAllData}
      >
        <p>
          Tem certeza de que deseja apagar <strong>todo o progresso salvo localmente</strong> de todos os 25 personagens?
        </p>
        <p className="text-zinc-400 text-xs">
          Dica: se quiser guardar uma cópia antes, clique em <strong>Exportar JSON</strong> na aba Configuração.
        </p>
      </ConfirmModal>

      <CloudTutorialModal open={showCloudTutorial} onClose={() => setShowCloudTutorial(false)} />
    </div>
    </InterfaceContext.Provider>
  );
}
