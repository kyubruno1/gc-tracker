import React, { useEffect, useMemo, useRef, useState } from 'react';

/**
 * Grand Chase Character Progression Tracker
 * - Single-file React component with Tailwind CSS
 * - Automatic Wednesday 03:00 BRT (UTC-3) weekly reset
 * - Reliable localStorage persistence + JSON Export/Import + Optional Cloud Sync (JSONBin.io)
 * - Synchronized state across tabs (Milestones, Weekly, Void Calc, Void Set, Void Acc, Awakening, Earrings, Runes, Settings)
 */

const STORAGE_KEY = 'gc_progression_tracker_v1';
const CLOUD_CONFIG_KEY = 'gc_progression_cloud_config_v1';
const UI_PREFS_KEY = 'gc_progression_ui_prefs_v1';
const WEEKLY_CRITERIA_KEY = 'gc_progression_weekly_criteria_v1';
const JSONBIN_BASE_URL = 'https://api.jsonbin.io/v3/b';
const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const RESET_HOUR_UTC = 6; // Quarta-feira 03:00 BRT (UTC-3) === 06:00 UTC

const BOX_COST = 40;

// 25 personagens em ordem original canônica do Grand Chase
const CHARACTERS = [
  { id: 'elesis', name: 'Elesis', bgHex: '#dc2626', textHex: '#ffffff' },
  { id: 'lire', name: 'Lire', bgHex: '#2ca038', textHex: '#ffffff' },
  { id: 'arme', name: 'Arme', bgHex: '#8e3ca8', textHex: '#ffffff' },
  { id: 'lass', name: 'Lass', bgHex: '#a5c6ea', textHex: '#18181b' },
  { id: 'ryan', name: 'Ryan', bgHex: '#e67e22', textHex: '#18181b' },
  { id: 'ronan', name: 'Ronan', bgHex: '#1d7bb8', textHex: '#ffffff' },
  { id: 'amy', name: 'Amy', bgHex: '#ff5ca8', textHex: '#18181b' },
  { id: 'jin', name: 'Jin', bgHex: '#c93326', textHex: '#ffffff' },
  { id: 'sieghart', name: 'Sieghart', bgHex: '#233342', textHex: '#ffffff' },
  { id: 'mari', name: 'Mari', bgHex: '#5aaae0', textHex: '#18181b' },
  { id: 'dio', name: 'Dio', bgHex: '#4f1e63', textHex: '#ffffff' },
  { id: 'zero', name: 'Zero', bgHex: '#84cc97', textHex: '#18181b' },
  { id: 'rey', name: 'Rey', bgHex: '#9c1c4e', textHex: '#ffffff' },
  { id: 'lupus', name: 'Lupus', bgHex: '#d8432e', textHex: '#ffffff' },
  { id: 'lin', name: 'Lin', bgHex: '#89c4eb', textHex: '#18181b' },
  { id: 'azin', name: 'Azin', bgHex: '#155882', textHex: '#ffffff' },
  { id: 'holy', name: 'Holy', bgHex: '#7be055', textHex: '#18181b' },
  { id: 'edel', name: 'Edel', bgHex: '#273a4a', textHex: '#ffffff' },
  { id: 'veigas', name: 'Veigas', bgHex: '#6c2b82', textHex: '#ffffff' },
  { id: 'decane', name: 'Decane', bgHex: '#3b1847', textHex: '#ffffff' },
  { id: 'ai', name: 'Ai', bgHex: '#18a8f5', textHex: '#18181b' },
  { id: 'kallia', name: 'Kallia', bgHex: '#f0ab35', textHex: '#18181b' },
  { id: 'iris', name: 'Iris', bgHex: '#bce8ce', textHex: '#18181b' },
  { id: 'uno', name: 'Uno', bgHex: '#1b141f', textHex: '#ffffff' },
  { id: 'ereb', name: 'Ereb', bgHex: '#6d258c', textHex: '#ffffff' },
];

const POWER_RANGES = [
  { id: '100k_200k', label: '100k-200k', minK: 100, dotColor: '#d9d9d9' },
  { id: '200k_300k', label: '200k-300k', minK: 200, dotColor: '#f4c7c3' },
  { id: '300k_400k', label: '300k-400k', minK: 300, dotColor: '#f4c7c3' },
  { id: '400k_500k', label: '400k-500k', minK: 400, dotColor: '#f4c7c3' },
  { id: '500k_550k', label: '500k-550k', minK: 500, dotColor: '#fce8b2' },
  { id: '550k_600k', label: '550k-600k', minK: 550, dotColor: '#fce8b2' },
  { id: '600k_650k', label: '600k-650k', minK: 600, dotColor: '#d9ead3' },
  { id: '650k_700k', label: '650k-700k', minK: 650, dotColor: '#93e697' },
  { id: '700k_750k', label: '700k-750k', minK: 700, dotColor: '#4be038' },
  { id: '750k_800k', label: '750k-800k', minK: 750, dotColor: '#9af241' },
  { id: '800k_850k', label: '800k-850k', minK: 800, dotColor: '#c9daf8' },
  { id: '850k_900k', label: '850k-900k', minK: 850, dotColor: '#6fa8dc' },
  { id: '900k_950k', label: '900k-950k', minK: 900, dotColor: '#5cb8ff' },
  { id: '950k_1000k', label: '950k-1000k', minK: 950, dotColor: '#259cff' },
  { id: '1000k_1100k', label: '1000k-1100k', minK: 1000, dotColor: '#d9c5eb' },
  { id: '1100k_1200k', label: '1100k-1200k', minK: 1100, dotColor: '#d9c5eb' },
  { id: '1200k_1300k', label: '1200k-1300k', minK: 1200, dotColor: '#d9c5eb' },
  { id: '1300k_1400k', label: '1300k-1400k', minK: 1300, dotColor: '#d9c5eb' },
  { id: '1400k_1500k', label: '1400k-1500k', minK: 1400, dotColor: '#d9c5eb' },
  { id: '1500k_1600k', label: '1500k-1600k', minK: 1500, dotColor: '#d9c5eb' },
  { id: '1600k_1700k', label: '1600k-1700k', minK: 1600, dotColor: '#c9ade6' },
  { id: '1700k_1800k', label: '1700k-1800k', minK: 1700, dotColor: '#c9ade6' },
  { id: '1800k_1900k', label: '1800k-1900k', minK: 1800, dotColor: '#b996e0' },
  { id: '1900k_2000k', label: '1900k-2000k', minK: 1900, dotColor: '#b996e0' },
  { id: '2000k_2100k', label: '2000k-2100k', minK: 2000, dotColor: '#a87fd9' },
  { id: '2100k_plus', label: '2100k+', minK: 2100, dotColor: '#9869d1' },
];

const HEADER_POWER_FILTERS = [
  { id: 'all', label: 'Poder: Todos', minK: 0 },
  { id: '350k_plus', label: 'Poder: 350k+ (2F - Void 1, 2, 3)', minK: 350 },
  { id: '550k_plus', label: 'Poder: 550k+ (3F - Void 1 e 2 / 2F - Void 4)', minK: 550 },
  { id: '700k_plus', label: 'Poder: 700k+', minK: 700 },
  { id: '800k_plus', label: 'Poder: 800k+ (3F - Void 4)', minK: 800 },
  { id: '1000k_plus', label: 'Poder: 1000k+', minK: 1000 },
  { id: '1500k_plus', label: 'Poder: 1500k+', minK: 1500 },
];

const LEGACY_POWER_RANGE_MAP = {
  under_1_2m: '1100k_1200k',
  '1_2m_to_1_5m': '1400k_1500k',
  over_1_5m: '1500k_1600k',
  '1200_1300k': '1200k_1300k',
};

const VOID_SET_PIECES = [
  { key: 'weapon', label: 'Arma' },
  { key: 'helm', label: 'Elmo' },
  { key: 'upper', label: 'Cota' },
  { key: 'lower', label: 'Calça' },
  { key: 'gloves', label: 'Luvas' },
  { key: 'shoes', label: 'Botas' },
  { key: 'cape', label: 'Capa' },
];

const VOID_ACC_PIECES = [
  { key: 'diadema', label: 'Diadema' },
  { key: 'mascara', label: 'Máscara' },
  { key: 'asas', label: 'Asas' },
  { key: 'facas', label: 'Facas' },
  { key: 'escudos', label: 'Escudos' },
];

const TITLE_ICON_SRC = './brand/title.png';

const D1_COSTS = [20, 30, 40, 50, 40, 50, 60, 70, 60, 70, 80, 100, 100];
const D2_COSTS = [50, 40, 50, 60, 70, 60, 70, 80, 100];

const D1_STEPS = D1_COSTS.map((cost, idx) => ({
  id: `d1_${idx}`,
  type: idx === 0 || idx === 3 || idx === 7 || idx === D1_COSTS.length - 1 ? 'Skill' : 'Núcleo',
  cost,
}));

const D2_STEPS = D2_COSTS.map((cost, idx) => ({
  id: `d2_${idx}`,
  type: idx % 2 === 0 ? 'Skill' : 'Núcleo',
  cost,
}));

function calculateAwakeningWeeksRemaining(steps, checks) {
  const remainingCosts = steps
    .filter((_, idx) => !Boolean(checks[idx]))
    .map((s) => s.cost);

  if (remainingCosts.length === 0) return 0;

  const WEEKLY_GAIN = 100;
  const MAX_BANK = 200;
  let weeks = 0;
  let bank = 0;
  let stepIdx = 0;

  while (stepIdx < remainingCosts.length && weeks < 200) {
    weeks += 1;
    bank = Math.min(MAX_BANK, bank + WEEKLY_GAIN);

    while (stepIdx < remainingCosts.length && bank >= remainingCosts[stepIdx]) {
      bank -= remainingCosts[stepIdx];
      stepIdx += 1;
    }
  }

  return weeks;
}

const MILESTONE_KEYS = [
  { key: 'arma17', label: 'arma +17' },
  { key: 'andar30', label: 'andar 30' },
  { key: 'quatroSkill', label: '4 skill' },
  { key: 'esquiva2', label: 'esquiva 2' },
  { key: 'despertar1', label: 'despertar 1' },
  { key: 'despertar2', label: 'despertar 2' },
  { key: 'brincosLendarios', label: 'brincos lenda' },
  { key: 'piercingLendarios', label: 'piercing lendario' },
  { key: 'brincosCaos', label: 'brincos caos' },
  { key: 'piercingCaos', label: 'piercing caos' },
  { key: 'tornozeleira1', label: 'tornozeleira 1' },
  { key: 'tornozeleira2', label: 'tornozeleira 2' },
  { key: 'tornozeleira3', label: 'tornozeleira 3' },
  { key: 'tornozeleira4', label: 'tornozeleira 4' },
  { key: 'tornozeleira5', label: 'tornozeleira 5' },
  { key: 'colar', label: 'colar' },
  { key: 'tituloVoid1Bolado', label: 'titulo void 1 bolado' },
];

const WEEKLY_COLUMNS = [
  { key: 'furnace', label: 'Fornalha' },
  { key: 'altar', label: 'Altar' },
  { key: 'tower', label: 'Torre' },
  { key: 'voidArmor', label: 'Void Armadura' },
  { key: 'voidAcc', label: 'Void Acessório' },
  { key: 'abyssPath', label: 'Caminho Abissal' },
];

const DEFAULT_WEEKLY_CRITERIA = {
  furnace: false,
  altar: false,
  tower: true,
  voidArmor: true,
  voidAcc: true,
  abyssPath: false,
};

function loadWeeklyCriteria() {
  try {
    const raw = window.localStorage.getItem(WEEKLY_CRITERIA_KEY);
    if (!raw) return { ...DEFAULT_WEEKLY_CRITERIA };
    const parsed = JSON.parse(raw);
    const next = { ...DEFAULT_WEEKLY_CRITERIA };
    for (const col of WEEKLY_COLUMNS) {
      if (typeof parsed?.[col.key] === 'boolean') {
        next[col.key] = parsed[col.key];
      }
    }
    return next;
  } catch {
    return { ...DEFAULT_WEEKLY_CRITERIA };
  }
}

function isWeeklyCompleteForChar(weeklyState, criteria) {
  if (!weeklyState) return false;
  const activeKeys = WEEKLY_COLUMNS.filter((col) => Boolean(criteria?.[col.key])).map(
    (col) => col.key
  );
  const keysToCheck = activeKeys.length > 0 ? activeKeys : WEEKLY_COLUMNS.map((col) => col.key);
  return keysToCheck.every((key) => Boolean(weeklyState[key]));
}

function getLatestWednesdayResetMs(referenceMs) {
  const d = new Date(referenceMs);
  const utcDay = d.getUTCDay();
  const daysSinceWed = (utcDay - 3 + 7) % 7;
  const candidateUtcMs = Date.UTC(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate() - daysSinceWed,
    RESET_HOUR_UTC,
    0,
    0,
    0
  );
  return candidateUtcMs <= referenceMs ? candidateUtcMs : candidateUtcMs - ONE_WEEK_MS;
}

function getNextWednesdayResetMs(referenceMs) {
  return getLatestWednesdayResetMs(referenceMs) + ONE_WEEK_MS;
}

function formatCountdown(msRemaining) {
  const safe = Math.max(0, Math.floor(msRemaining / 1000));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}

function createEmptyCharacterState() {
  const milestones = {};
  for (const m of MILESTONE_KEYS) {
    milestones[m.key] = false;
  }

  return {
    favorite: false,
    powerRange: '100k_200k',
    weekly: {
      furnace: false,
      altar: false,
      tower: false,
      voidArmor: false,
      voidAcc: false,
      abyssPath: false,
    },
    epicDungeon: {
      furnace: false,
      altar: false,
      tower: false,
    },
    earrings: {
      dimensionalCores: 0,
      chaosFragments: 0,
      legendaryEarringFrags: 0,
      legendaryPiercingFrags: 0,
    },
    voidSet: {
      weapon: false,
      helm: false,
      upper: false,
      lower: false,
      gloves: false,
      shoes: false,
      cape: false,
    },
    voidAcc: {
      diadema: false,
      mascara: false,
      asas: false,
      facas: false,
      escudos: false,
    },
    voidCalc: {
      armorFull: 0,
      armorHalf: 0,
      accFull: 0,
      accHalf: 0,
    },
    wrathRunes: [false, false, false, false, false],
    awakening: {
      d1Checks: D1_STEPS.map(() => false),
      d2Checks: D2_STEPS.map(() => false),
    },
    milestones,
  };
}

function createInitialData() {
  const characters = {};
  for (const c of CHARACTERS) {
    characters[c.id] = createEmptyCharacterState();
  }
  return {
    lastWeeklyResetMs: getLatestWednesdayResetMs(Date.now()),
    characterOrder: CHARACTERS.map((c) => c.id),
    characters,
  };
}

function applyWeeklyResetToData(data, resetTimestampMs) {
  const nextCharacters = {};
  for (const c of CHARACTERS) {
    const prev = data.characters[c.id] || createEmptyCharacterState();
    nextCharacters[c.id] = {
      ...prev,
      weekly: {
        furnace: false,
        altar: false,
        tower: false,
        voidArmor: false,
        voidAcc: false,
        abyssPath: false,
      },
      epicDungeon: {
        furnace: false,
        altar: false,
        tower: false,
      },
    };
  }
  return {
    ...data,
    lastWeeklyResetMs: resetTimestampMs,
    characters: nextCharacters,
  };
}

function sanitizeImportedData(raw) {
  const empty = createInitialData();
  if (!raw || typeof raw !== 'object') return empty;

  const validIds = new Set(CHARACTERS.map((c) => c.id));
  const rawOrder = Array.isArray(raw.characterOrder) ? raw.characterOrder : [];
  const cleanOrder = [];
  for (const id of rawOrder) {
    if (validIds.has(id) && !cleanOrder.includes(id)) {
      cleanOrder.push(id);
    }
  }
  for (const c of CHARACTERS) {
    if (!cleanOrder.includes(c.id)) {
      cleanOrder.push(c.id);
    }
  }

  const characters = {};
  for (const c of CHARACTERS) {
    const base = createEmptyCharacterState();
    const saved = (raw.characters && raw.characters[c.id]) || {};
    const mappedPower = LEGACY_POWER_RANGE_MAP[saved.powerRange] || saved.powerRange;
    const validPower = POWER_RANGES.some((p) => p.id === mappedPower)
      ? mappedPower
      : base.powerRange;

    const voidSet = { ...base.voidSet, ...(saved.voidSet || {}) };
    const rawVoidAcc = saved.voidAcc || {};
    const voidAcc = {
      ...base.voidAcc,
      ...rawVoidAcc,
      diadema: rawVoidAcc.diadema ?? rawVoidAcc.circlet ?? false,
      mascara: rawVoidAcc.mascara ?? rawVoidAcc.mask ?? false,
      asas: rawVoidAcc.asas ?? rawVoidAcc.wings ?? rawVoidAcc.ring ?? false,
      facas: rawVoidAcc.facas ?? rawVoidAcc.knives ?? rawVoidAcc.necklace ?? false,
      escudos: rawVoidAcc.escudos ?? rawVoidAcc.shields ?? rawVoidAcc.anklet ?? false,
    };

    const runes = Array.isArray(saved.wrathRunes)
      ? [0, 1, 2, 3, 4].map((idx) => Boolean(saved.wrathRunes[idx]))
      : [...base.wrathRunes];

    const safeNum = (v) => {
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
    };

    characters[c.id] = {
      favorite: Boolean(saved.favorite),
      powerRange: validPower,
      weekly: { ...base.weekly, ...(saved.weekly || {}) },
      epicDungeon: { ...base.epicDungeon, ...(saved.epicDungeon || {}) },
      earrings: {
        dimensionalCores: safeNum(saved.earrings?.dimensionalCores),
        chaosFragments: safeNum(saved.earrings?.chaosFragments),
        legendaryEarringFrags: safeNum(saved.earrings?.legendaryEarringFrags),
        legendaryPiercingFrags: safeNum(saved.earrings?.legendaryPiercingFrags),
      },
      voidSet,
      voidAcc,
      voidCalc: {
        armorFull: safeNum(saved.voidCalc?.armorFull ?? saved.voidCalc?.armorBoxes),
        armorHalf: safeNum(saved.voidCalc?.armorHalf ?? saved.voidCalc?.armorExtra),
        accFull: safeNum(saved.voidCalc?.accFull ?? saved.voidCalc?.accBoxes),
        accHalf: safeNum(saved.voidCalc?.accHalf ?? saved.voidCalc?.accExtra),
      },
      wrathRunes: runes,
      awakening: {
        d1Checks: Array.isArray(saved.awakening?.d1Checks)
          ? D1_STEPS.map((_, i) => Boolean(saved.awakening.d1Checks[i]))
          : D1_STEPS.map(() => false),
        d2Checks: Array.isArray(saved.awakening?.d2Checks)
          ? D2_STEPS.map((_, i) => Boolean(saved.awakening.d2Checks[i]))
          : D2_STEPS.map(() => false),
      },
      milestones: { ...base.milestones, ...(saved.milestones || {}) },
    };
  }

  const latestReset = getLatestWednesdayResetMs(Date.now());
  const savedReset =
    typeof raw.lastWeeklyResetMs === 'number' && Number.isFinite(raw.lastWeeklyResetMs)
      ? raw.lastWeeklyResetMs
      : latestReset;

  let result = {
    lastWeeklyResetMs: savedReset,
    characterOrder: cleanOrder,
    characters,
  };

  if (latestReset > result.lastWeeklyResetMs) {
    result = applyWeeklyResetToData(result, latestReset);
  }

  return result;
}

function loadInitialState() {
  try {
    const rawStr = window.localStorage.getItem(STORAGE_KEY);
    if (!rawStr) {
      return createInitialData();
    }
    const parsed = JSON.parse(rawStr);
    return sanitizeImportedData(parsed);
  } catch (err) {
    console.warn('Falha ao carregar dados do localStorage, iniciando estado limpo:', err);
    return createInitialData();
  }
}

function loadCloudConfig() {
  try {
    const raw = window.localStorage.getItem(CLOUD_CONFIG_KEY);
    if (!raw) {
      return { apiKey: '', binId: '', autoSync: false, lastSyncedAt: null };
    }
    const parsed = JSON.parse(raw);
    return {
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      binId: typeof parsed.binId === 'string' ? parsed.binId : '',
      autoSync: Boolean(parsed.autoSync),
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
    };
  } catch {
    return { apiKey: '', binId: '', autoSync: false, lastSyncedAt: null };
  }
}

function loadUiPrefs() {
  try {
    const raw = window.localStorage.getItem(UI_PREFS_KEY);
    if (!raw) return { compactMode: false, showDashboard: true };
    const parsed = JSON.parse(raw);
    return {
      compactMode: Boolean(parsed.compactMode),
      showDashboard: parsed.showDashboard === undefined ? true : Boolean(parsed.showDashboard),
    };
  } catch {
    return { compactMode: false, showDashboard: true };
  }
}

const TABS = [
  { id: 'milestones', label: 'Marcos' },
  { id: 'weekly', label: 'Semanais' },
  { id: 'voidCalc', label: 'Calculadora Void' },
  { id: 'voidSet', label: 'Void Set' },
  { id: 'voidAcc', label: 'Void Acc' },
  { id: 'awakening', label: 'Despertar' },
  { id: 'earrings', label: 'Brincos' },
  { id: 'runes', label: 'Runas Raiva' },
  { id: 'settings', label: 'Configuração' },
];

function CheckBoxButton({ checked, onChange, disabled = false, title = '', compact = false }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      title={title}
      aria-pressed={checked}
      className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} rounded-md border flex items-center justify-center transition-all select-none mx-auto ${
        disabled
          ? 'opacity-40 cursor-not-allowed bg-zinc-900/60 border-zinc-800'
          : checked
          ? 'bg-emerald-500 border-emerald-400 text-zinc-950 shadow-sm shadow-emerald-500/20 hover:bg-emerald-400'
          : 'bg-zinc-950 border-zinc-700/80 text-transparent hover:border-zinc-500 hover:bg-zinc-900'
      }`}
    >
      <svg className="w-3.5 h-3.5 stroke-[3]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    </button>
  );
}

function ProgressBadge({ done, total, compact = false }) {
  const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
  const complete = done === total && total > 0;

  return (
    <div className="inline-flex flex-col items-center gap-1 min-w-[66px]">
      <span
        className={`px-2 py-0.5 rounded-md border font-mono text-[11px] font-medium leading-tight ${
          complete
            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
            : 'bg-zinc-900 text-zinc-300 border-zinc-800'
        }`}
      >
        {done}/{total}
      </span>
      {!compact && (
        <div className="w-14 h-1 rounded-full bg-zinc-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              complete ? 'bg-emerald-400' : 'bg-indigo-400'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
}

function CharacterAvatar({ char, compact = false }) {
  const [imgError, setImgError] = useState(false);
  const initials = char.name.slice(0, 2).toUpperCase();
  const isLightBg = char.textHex === '#18181b';

  return (
    <div
      style={{
        backgroundColor: char.bgHex,
        color: char.textHex,
      }}
      className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} rounded-md flex items-center justify-center shrink-0 overflow-hidden border ${
        isLightBg ? 'border-black/20' : 'border-white/25'
      }`}
    >
      {!imgError ? (
        <img
          src={`./avatars/${char.id}.png`}
          alt={char.name}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="text-[10px] font-bold tracking-tight">{initials}</span>
      )}
    </div>
  );
}

function RuneHeaderIcon({ index }) {
  const [imgError, setImgError] = useState(false);

  const renderShapeFallback = () => {
    switch (index) {
      case 0:
        return (
          <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow">
            <circle
              cx="14"
              cy="14"
              r="10"
              fill="#94a3b8"
              fillOpacity="0.35"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
          </svg>
        );
      case 1:
        return (
          <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow">
            <polygon
              points="14,4 25,23 3,23"
              fill="#94a3b8"
              fillOpacity="0.35"
              stroke="#cbd5e1"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        );
      case 2:
        return (
          <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow">
            <polygon
              points="14,3 25,14 14,25 3,14"
              fill="#94a3b8"
              fillOpacity="0.35"
              stroke="#cbd5e1"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        );
      case 3:
        return (
          <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow">
            <polygon
              points="14,3 24.5,10.6 20.5,23 7.5,23 3.5,10.6"
              fill="#94a3b8"
              fillOpacity="0.35"
              stroke="#cbd5e1"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow">
            <polygon
              points="14,3 23.5,8.5 23.5,19.5 14,25 4.5,19.5 4.5,8.5"
              fill="#94a3b8"
              fillOpacity="0.35"
              stroke="#cbd5e1"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        );
    }
  };

  return (
    <div className="flex flex-col items-center justify-center gap-1" title={`Runa ${index + 1}`}>
      {!imgError ? (
        <img
          src={`./runes/runa${index + 1}.png`}
          alt={`Runa ${index + 1}`}
          onError={() => setImgError(true)}
          className="w-6 h-6 object-contain drop-shadow"
        />
      ) : (
        renderShapeFallback()
      )}
      <span className="text-[10px] font-medium text-zinc-400 normal-case tracking-normal leading-none">
        Slot {index + 1}
      </span>
    </div>
  );
}

function CharacterBadge({ char, isFavorite = false, onToggleFavorite, compact = false, isDragging, isDragOver }) {
  const isLightBg = char.textHex === '#18181b';

  return (
    <div
      style={{
        backgroundColor: char.bgHex,
        color: char.textHex,
      }}
      className={`flex items-center justify-between gap-1.5 ${
        compact ? 'px-2 py-1' : 'px-2.5 py-1.5'
      } rounded-lg border select-none cursor-grab active:cursor-grabbing transition-all ${
        isLightBg ? 'border-black/15' : 'border-white/15'
      } ${
        isDragging ? 'opacity-60 scale-[0.99] ring-2 ring-indigo-400' : ''
      } ${isDragOver ? 'ring-2 ring-amber-300' : ''}`}
      title="Arraste para reordenar"
    >
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
        <span className={`hidden sm:inline ${isLightBg ? 'text-zinc-900/60' : 'text-white/75'} text-xs leading-none`}>
          ⋮⋮
        </span>
        <CharacterAvatar char={char} compact={compact} />
        <span className="font-semibold text-xs sm:text-[13px] tracking-tight truncate">
          {char.name}
        </span>
      </div>
      {onToggleFavorite && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          title={isFavorite ? 'Remover dos favoritos' : 'Marcar como favorito'}
          className={`text-xs leading-none px-1 py-0.5 rounded transition-transform hover:scale-110 shrink-0 ${
            isFavorite
              ? isLightBg
                ? 'text-amber-700 font-bold'
                : 'text-amber-300 font-bold'
              : isLightBg
              ? 'text-zinc-900/45 hover:text-zinc-900'
              : 'text-white/45 hover:text-white'
          }`}
        >
          {isFavorite ? '★' : '☆'}
        </button>
      )}
    </div>
  );
}

function PowerSelect({ value, onChange }) {
  const resolvedValue = LEGACY_POWER_RANGE_MAP[value] || value;
  const selected =
    POWER_RANGES.find((pr) => pr.id === resolvedValue) || POWER_RANGES[0];

  const getTierBadge = (minK) => {
    if (minK >= 1500) return { tag: 'END', cls: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/40' };
    if (minK >= 1000) return { tag: '1M+', cls: 'bg-purple-500/20 text-purple-200 border-purple-400/40' };
    if (minK >= 800) return { tag: '3F·V4', cls: 'bg-sky-500/20 text-sky-200 border-sky-400/40' };
    if (minK >= 550) return { tag: '3F·V1-2', cls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40' };
    if (minK >= 350) return { tag: '2F·V1-3', cls: 'bg-amber-500/20 text-amber-200 border-amber-400/40' };
    return { tag: 'BASE', cls: 'bg-zinc-800 text-zinc-400 border-zinc-700/70' };
  };

  const tier = getTierBadge(selected.minK);

  return (
    <div
      style={{ borderColor: `${selected.dotColor}88` }}
      title={`${selected.label} • Patamar ${tier.tag}`}
      className="inline-flex items-center gap-1.5 bg-zinc-950 border hover:brightness-110 rounded-lg px-2 py-1 focus-within:ring-2 focus-within:ring-indigo-500/60 transition-all"
    >
      <span
        className="w-3 h-3 rounded-full shrink-0 border border-black/40 shadow-xs"
        style={{ backgroundColor: selected.dotColor }}
        aria-hidden="true"
      />
      <span
        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border leading-none shrink-0 ${tier.cls}`}
      >
        {tier.tag}
      </span>
      <select
        value={selected.id}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-xs font-semibold font-mono text-zinc-100 focus:outline-none cursor-pointer pr-0.5"
      >
        {POWER_RANGES.map((pr) => (
          <option key={pr.id} value={pr.id} className="bg-zinc-950 text-zinc-100">
            {pr.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function App() {
  const [saveData, setSaveData] = useState(loadInitialState);
  const [weeklyCriteria, setWeeklyCriteria] = useState(loadWeeklyCriteria);
  const [undoSnapshot, setUndoSnapshot] = useState(null);
  const [cloudConfig, setCloudConfig] = useState(loadCloudConfig);
  const [uiPrefs, setUiPrefs] = useState(loadUiPrefs);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [showCloudTutorial, setShowCloudTutorial] = useState(false);
  const [showWipeConfirm, setShowWipeConfirm] = useState(false);
  const [showWeeklyResetConfirm, setShowWeeklyResetConfirm] = useState(false);
  const [showBulkClearConfirm, setShowBulkClearConfirm] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [awakeningView, setAwakeningView] = useState('all');
  const [titleImgError, setTitleImgError] = useState(false);
  const [activeTab, setActiveTab] = useState('weekly');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyPendingWeekly, setOnlyPendingWeekly] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [powerFilter, setPowerFilter] = useState('all');
  const [sortCriteria, setSortCriteria] = useState('custom');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [bannerMsg, setBannerMsg] = useState(null);
  const [draggedCharId, setDraggedCharId] = useState(null);
  const [dragOverCharId, setDragOverCharId] = useState(null);
  const [milestonesScrollWidth, setMilestonesScrollWidth] = useState(0);
  const [awakeningScrollWidth, setAwakeningScrollWidth] = useState(0);

  const fileInputRef = useRef(null);
  const searchInputRef = useRef(null);
  const autoSyncTimerRef = useRef(null);
  const skipNextAutoSyncRef = useRef(true);
  const milestonesTopScrollRef = useRef(null);
  const milestonesTableScrollRef = useRef(null);
  const milestonesTableRef = useRef(null);
  const awakeningTopScrollRef = useRef(null);
  const awakeningTableScrollRef = useRef(null);
  const awakeningTableRef = useRef(null);
  const isSyncingScrollRef = useRef(false);

  const showBanner = (msg, snapshot = null) => {
    setBannerMsg(msg);
    setUndoSnapshot(snapshot);
  };

  const handleUndoLastAction = () => {
    if (!undoSnapshot) return;
    setSaveData(undoSnapshot);
    setUndoSnapshot(null);
    setBannerMsg('Última alteração em lote desfeita com sucesso.');
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch (err) {
      console.warn('Erro ao salvar no localStorage:', err);
    }
  }, [saveData]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(cloudConfig));
    } catch (err) {
      console.warn('Erro ao salvar configuração da nuvem:', err);
    }
  }, [cloudConfig]);

  useEffect(() => {
    try {
      window.localStorage.setItem(UI_PREFS_KEY, JSON.stringify(uiPrefs));
    } catch {
      // ignora
    }
  }, [uiPrefs]);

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
          return applyWeeklyResetToData(prev, latestReset);
        }
        return prev;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeTab !== 'milestones') return;
    const updateWidth = () => {
      if (milestonesTableRef.current) {
        setMilestonesScrollWidth(milestonesTableRef.current.scrollWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [activeTab, searchQuery, onlyPendingWeekly, onlyFavorites, powerFilter, sortCriteria, uiPrefs.compactMode]);

  useEffect(() => {
    if (activeTab !== 'awakening') return;
    const updateWidth = () => {
      if (awakeningTableRef.current) {
        setAwakeningScrollWidth(awakeningTableRef.current.scrollWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [activeTab, awakeningView, searchQuery, onlyPendingWeekly, onlyFavorites, powerFilter, sortCriteria, uiPrefs.compactMode]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const target = e.target;
      const isInputField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (showWipeConfirm) {
          setShowWipeConfirm(false);
          return;
        }
        if (showWeeklyResetConfirm) {
          setShowWeeklyResetConfirm(false);
          return;
        }
        if (showBulkClearConfirm) {
          setShowBulkClearConfirm(false);
          return;
        }
        if (showCloudTutorial) {
          setShowCloudTutorial(false);
          return;
        }
        if (searchQuery || onlyPendingWeekly || onlyFavorites || powerFilter !== 'all' || sortCriteria !== 'custom') {
          setSearchQuery('');
          setOnlyPendingWeekly(false);
          setOnlyFavorites(false);
          setPowerFilter('all');
          setSortCriteria('custom');
        }
        if (isInputField) {
          e.preventDefault();
          searchInputRef.current?.blur();
          if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
        }
        return;
      }

      if (isInputField) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      const num = Number(e.key);
      if (num >= 1 && num <= TABS.length) {
        e.preventDefault();
        setActiveTab(TABS[num - 1].id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showWipeConfirm,
    showWeeklyResetConfirm,
    showBulkClearConfirm,
    showCloudTutorial,
    searchQuery,
    onlyPendingWeekly,
    onlyFavorites,
    powerFilter,
    sortCriteria,
  ]);

  const handleMilestonesTopScroll = (e) => {
    if (isSyncingScrollRef.current) return;
    isSyncingScrollRef.current = true;
    if (milestonesTableScrollRef.current) {
      milestonesTableScrollRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
    requestAnimationFrame(() => {
      isSyncingScrollRef.current = false;
    });
  };

  const handleMilestonesTableScroll = (e) => {
    if (isSyncingScrollRef.current) return;
    isSyncingScrollRef.current = true;
    if (milestonesTopScrollRef.current) {
      milestonesTopScrollRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
    requestAnimationFrame(() => {
      isSyncingScrollRef.current = false;
    });
  };

  const handleAwakeningTopScroll = (e) => {
    if (isSyncingScrollRef.current) return;
    isSyncingScrollRef.current = true;
    if (awakeningTableScrollRef.current) {
      awakeningTableScrollRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
    requestAnimationFrame(() => {
      isSyncingScrollRef.current = false;
    });
  };

  const handleAwakeningTableScroll = (e) => {
    if (isSyncingScrollRef.current) return;
    isSyncingScrollRef.current = true;
    if (awakeningTopScrollRef.current) {
      awakeningTopScrollRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
    requestAnimationFrame(() => {
      isSyncingScrollRef.current = false;
    });
  };

  const pushToCloud = async (dataToSend, { silent = false } = {}) => {
    const trimmedKey = cloudConfig.apiKey.trim();
    const trimmedBinId = cloudConfig.binId.trim();

    if (!trimmedKey) {
      if (!silent) {
        showBanner('Informe a X-Master-Key do JSONBin.io na aba Configuração antes de salvar na nuvem.');
      }
      return;
    }

    setCloudBusy(true);
    try {
      const payload = {
        app: 'gc-progression-tracker',
        updatedAt: new Date().toISOString(),
        data: dataToSend,
      };

      if (!trimmedBinId) {
        const res = await fetch(JSONBIN_BASE_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Master-Key': trimmedKey,
            'X-Bin-Name': 'gc-progression-tracker',
          },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.message || `HTTP ${res.status}`);
        }
        const createdId = json?.metadata?.id || json?.record?.id || '';
        const stamp = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        setCloudConfig((prev) => ({
          ...prev,
          binId: createdId,
          lastSyncedAt: stamp,
        }));
        if (!silent) {
          showBanner(`Bin criado e progresso salvo na nuvem! Bin ID: ${createdId}`);
        }
      } else {
        const res = await fetch(`${JSONBIN_BASE_URL}/${encodeURIComponent(trimmedBinId)}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-Master-Key': trimmedKey,
          },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.message || `HTTP ${res.status}`);
        }
        const stamp = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        setCloudConfig((prev) => ({
          ...prev,
          lastSyncedAt: stamp,
        }));
        if (!silent) {
          showBanner(`Progresso sincronizado na nuvem às ${stamp}.`);
        }
      }
    } catch (err) {
      if (!silent) {
        showBanner('Falha ao salvar na nuvem: ' + err.message);
      }
    } finally {
      setCloudBusy(false);
    }
  };

  const pullFromCloud = async () => {
    const trimmedKey = cloudConfig.apiKey.trim();
    const trimmedBinId = cloudConfig.binId.trim();

    if (!trimmedKey || !trimmedBinId) {
      showBanner('Preencha a X-Master-Key e o Bin ID para carregar os dados da nuvem.');
      return;
    }

    setCloudBusy(true);
    try {
      const res = await fetch(`${JSONBIN_BASE_URL}/${encodeURIComponent(trimmedBinId)}/latest`, {
        method: 'GET',
        headers: {
          'X-Master-Key': trimmedKey,
        },
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || `HTTP ${res.status}`);
      }
      const rawRecord = json?.record?.data || json?.record || json;
      const sanitized = sanitizeImportedData(rawRecord);
      skipNextAutoSyncRef.current = true;
      setSaveData(sanitized);
      const stamp = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      setCloudConfig((prev) => ({
        ...prev,
        lastSyncedAt: stamp,
      }));
      showBanner(`Dados carregados da nuvem e salvos no navegador às ${stamp}.`);
    } catch (err) {
      showBanner('Falha ao carregar da nuvem: ' + err.message);
    } finally {
      setCloudBusy(false);
    }
  };

  useEffect(() => {
    if (skipNextAutoSyncRef.current) {
      skipNextAutoSyncRef.current = false;
      return;
    }
    if (!cloudConfig.autoSync || !cloudConfig.apiKey.trim()) {
      return;
    }
    if (autoSyncTimerRef.current) {
      clearTimeout(autoSyncTimerRef.current);
    }
    autoSyncTimerRef.current = setTimeout(() => {
      pushToCloud(saveData, { silent: true });
    }, 1200);

    return () => {
      if (autoSyncTimerRef.current) {
        clearTimeout(autoSyncTimerRef.current);
      }
    };
  }, [saveData, cloudConfig.autoSync, cloudConfig.apiKey, cloudConfig.binId]);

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

  const accountSummary = useMemo(() => {
    let weeklyCompletedChars = 0;
    let totalWeeklyChecks = 0;
    const activeCriteriaCols = WEEKLY_COLUMNS.filter((col) => Boolean(weeklyCriteria?.[col.key]));
    const criteriaColsForGlobal =
      activeCriteriaCols.length > 0 ? activeCriteriaCols : WEEKLY_COLUMNS;
    const maxWeeklyChecks = orderedCharacters.length * criteriaColsForGlobal.length;
    let voidReadyChars = 0;
    let totalVoidBoxes = 0;
    let totalVoidHalfFrags = 0;
    let closestVoidBox = null;
    let favoritesCount = 0;
    let endgameCount = 0;
    let completedVoidSetPieces = 0;
    let completedVoidAccPieces = 0;
    let fullVoidSetChars = 0;
    let fullVoidAccChars = 0;
    let totalDimCores = 0;
    let totalChaosFrags = 0;
    let completeEarringChars = 0;
    let chars1000kPlus = 0;
    let chars1500kPlus = 0;

    const totalVoidSetPieces = orderedCharacters.length * VOID_SET_PIECES.length;
    const totalVoidAccPieces = orderedCharacters.length * VOID_ACC_PIECES.length;
    const totalVoidPiecesAll = totalVoidSetPieces + totalVoidAccPieces;

    for (const char of orderedCharacters) {
      const st = saveData.characters[char.id] || createEmptyCharacterState();
      if (st.favorite) favoritesCount += 1;

      const resolvedPower = LEGACY_POWER_RANGE_MAP[st.powerRange] || st.powerRange;
      const rangeObj = POWER_RANGES.find((p) => p.id === resolvedPower) || POWER_RANGES[0];
      if (rangeObj.minK >= 1000) {
        endgameCount += 1;
        chars1000kPlus += 1;
      }
      if (rangeObj.minK >= 1500) {
        chars1500kPlus += 1;
      }

      const er = st.earrings || {};
      const ms = st.milestones || {};
      const dimCores = er.dimensionalCores ?? er.legendaryEarringFrags ?? 0;
      const chaosFrags = er.chaosFragments ?? er.legendaryPiercingFrags ?? 0;
      totalDimCores += dimCores;
      totalChaosFrags += chaosFrags;
      if (
        ms.brincosLendarios &&
        ms.piercingLendarios &&
        ms.brincosCaos &&
        ms.piercingCaos
      ) {
        completeEarringChars += 1;
      }

      const vsDone = VOID_SET_PIECES.filter((p) => Boolean(st.voidSet?.[p.key])).length;
      const vaDone = VOID_ACC_PIECES.filter((p) => Boolean(st.voidAcc?.[p.key])).length;
      completedVoidSetPieces += vsDone;
      completedVoidAccPieces += vaDone;
      if (vsDone === VOID_SET_PIECES.length) fullVoidSetChars += 1;
      if (vaDone === VOID_ACC_PIECES.length) fullVoidAccChars += 1;

      const criteriaDone = criteriaColsForGlobal.filter((col) =>
        Boolean(st.weekly?.[col.key])
      ).length;
      totalWeeklyChecks += criteriaDone;
      if (isWeeklyCompleteForChar(st.weekly, weeklyCriteria)) {
        weeklyCompletedChars += 1;
      }

      const armorHalf = st.voidCalc?.armorHalf ?? 0;
      const accHalf = st.voidCalc?.accHalf ?? 0;
      totalVoidHalfFrags += armorHalf + accHalf;

      const armorTotal = (st.voidCalc?.armorFull ?? 0) + Math.floor(armorHalf / 2);
      const accTotal = (st.voidCalc?.accFull ?? 0) + Math.floor(accHalf / 2);
      const armorBoxes = Math.floor(armorTotal / BOX_COST);
      const accBoxes = Math.floor(accTotal / BOX_COST);
      totalVoidBoxes += armorBoxes + accBoxes;
      if (armorBoxes > 0 || accBoxes > 0) {
        voidReadyChars += 1;
      }

      const armorMissingForBox = BOX_COST - (armorTotal % BOX_COST);
      if (armorTotal > 0 && armorMissingForBox < BOX_COST) {
        if (!closestVoidBox || armorMissingForBox < closestVoidBox.missing) {
          closestVoidBox = { charName: char.name, typeLabel: 'Arm.', missing: armorMissingForBox };
        }
      }

      const accMissingForBox = BOX_COST - (accTotal % BOX_COST);
      if (accTotal > 0 && accMissingForBox < BOX_COST) {
        if (!closestVoidBox || accMissingForBox < closestVoidBox.missing) {
          closestVoidBox = { charName: char.name, typeLabel: 'Acc.', missing: accMissingForBox };
        }
      }
    }

    const weeklyPct =
      maxWeeklyChecks > 0 ? Math.min(100, Math.round((totalWeeklyChecks / maxWeeklyChecks) * 100)) : 0;

    const completedVoidPiecesAll = completedVoidSetPieces + completedVoidAccPieces;
    const voidGearPct =
      totalVoidPiecesAll > 0
        ? Math.min(100, Math.round((completedVoidPiecesAll / totalVoidPiecesAll) * 100))
        : 0;

    return {
      weeklyCompletedChars,
      totalWeeklyChecks,
      maxWeeklyChecks,
      weeklyPct,
      criteriaLabels: criteriaColsForGlobal.map((c) => c.label),
      voidReadyChars,
      totalVoidBoxes,
      totalVoidHalfFrags,
      closestVoidBox,
      favoritesCount,
      endgameCount,
      completedVoidSetPieces,
      totalVoidSetPieces,
      completedVoidAccPieces,
      totalVoidAccPieces,
      completedVoidPiecesAll,
      totalVoidPiecesAll,
      voidGearPct,
      fullVoidSetChars,
      fullVoidAccChars,
      totalDimCores,
      totalChaosFrags,
      completeEarringChars,
      chars1000kPlus,
      chars1500kPlus,
    };
  }, [orderedCharacters, saveData.characters, weeklyCriteria]);

  const accountSummaryText = useMemo(() => {
    const lines = [
      `📊 *Grand Chase Tracker — Resumo da Conta*`,
      `• *Semanais:* ${accountSummary.weeklyCompletedChars}/${orderedCharacters.length} chars (${accountSummary.totalWeeklyChecks}/${accountSummary.maxWeeklyChecks} checks • ${accountSummary.weeklyPct}%)`,
      `• *Calculadora Void:* ${accountSummary.totalVoidBoxes} ${accountSummary.totalVoidBoxes === 1 ? 'caixa' : 'caixas'} (${accountSummary.voidReadyChars} chars ≥40 • ${accountSummary.totalVoidHalfFrags} pela metade)`,
      `• *Void Set & Acc:* ${accountSummary.completedVoidPiecesAll}/${accountSummary.totalVoidPiecesAll} peças (${accountSummary.voidGearPct}%) — Set: ${accountSummary.completedVoidSetPieces}/${accountSummary.totalVoidSetPieces} (${accountSummary.fullVoidSetChars} full) | Acc: ${accountSummary.completedVoidAccPieces}/${accountSummary.totalVoidAccPieces} (${accountSummary.fullVoidAccChars} full)`,
      `• *Brincos & Recursos:* ${accountSummary.totalDimCores.toLocaleString('pt-BR')} Núcleos Dim. | ${accountSummary.totalChaosFrags.toLocaleString('pt-BR')} Frag. Caos | ${accountSummary.completeEarringChars} full brincos`,
      `• *Mains & Poder:* ★ ${accountSummary.favoritesCount} mains | ${accountSummary.chars1000kPlus} chars 1000k+ | ${accountSummary.chars1500kPlus} chars 1500k+`,
    ];
    return lines.join('\n');
  }, [accountSummary, orderedCharacters.length]);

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

  const filteredCharacters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const activePowerFilterObj = HEADER_POWER_FILTERS.find((pf) => pf.id === powerFilter);

    const list = orderedCharacters.filter((c) => {
      const st = saveData.characters[c.id] || createEmptyCharacterState();
      if (q && !c.name.toLowerCase().includes(q)) return false;
      if (onlyFavorites && !st.favorite) return false;
      if (onlyPendingWeekly) {
        if (isWeeklyCompleteForChar(st.weekly, weeklyCriteria)) return false;
      }
      if (activePowerFilterObj && activePowerFilterObj.minK > 0) {
        const resolvedPower = LEGACY_POWER_RANGE_MAP[st.powerRange] || st.powerRange;
        const rangeObj = POWER_RANGES.find((p) => p.id === resolvedPower) || POWER_RANGES[0];
        if (rangeObj.minK < activePowerFilterObj.minK) return false;
      }
      return true;
    });

    if (sortCriteria === 'custom') {
      return list;
    }

    return [...list].sort((a, b) => {
      const stA = saveData.characters[a.id] || createEmptyCharacterState();
      const stB = saveData.characters[b.id] || createEmptyCharacterState();

      if (sortCriteria === 'power_desc') {
        const pA =
          POWER_RANGES.find((p) => p.id === (LEGACY_POWER_RANGE_MAP[stA.powerRange] || stA.powerRange))
            ?.minK ?? 0;
        const pB =
          POWER_RANGES.find((p) => p.id === (LEGACY_POWER_RANGE_MAP[stB.powerRange] || stB.powerRange))
            ?.minK ?? 0;
        return pB - pA;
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
        const normA = wA === 0 ? 9999 : wA;
        const normB = wB === 0 ? 9999 : wB;
        return normA - normB;
      }

      return 0;
    });
  }, [
    orderedCharacters,
    saveData.characters,
    weeklyCriteria,
    searchQuery,
    onlyFavorites,
    onlyPendingWeekly,
    powerFilter,
    sortCriteria,
  ]);

  const updateCharacter = (charId, updater) => {
    setSaveData((prev) => {
      const currentChar = prev.characters[charId] || createEmptyCharacterState();
      const nextChar = typeof updater === 'function' ? updater(currentChar) : { ...currentChar, ...updater };
      return {
        ...prev,
        characters: {
          ...prev.characters,
          [charId]: nextChar,
        },
      };
    });
  };

  const toggleCharacterFavorite = (charId) => {
    updateCharacter(charId, (prev) => ({
      ...prev,
      favorite: !prev.favorite,
    }));
  };

  const setCharacterPowerRange = (charId, nextRange) => {
    updateCharacter(charId, (prev) => ({
      ...prev,
      powerRange: nextRange,
    }));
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
        nextCharacters[c.id] = {
          ...cur,
          weekly: {
            furnace: true,
            altar: true,
            tower: true,
            voidArmor: true,
            voidAcc: true,
            abyssPath: true,
          },
          epicDungeon: {
            furnace: true,
            altar: true,
            tower: true,
          },
        };
      }
      return { ...prev, characters: nextCharacters };
    });
    showBanner(
      `Semanais marcadas como concluídas em lote para ${filteredCharacters.length} personagem(ns) exibido(s).`,
      snapshot
    );
  };

  const handleBulkClearDisplayedWeekly = () => {
    if (filteredCharacters.length === 0) return;
    const snapshot = saveData;
    const targetIds = new Set(filteredCharacters.map((c) => c.id));
    setSaveData((prev) => {
      const nextCharacters = { ...prev.characters };
      for (const c of CHARACTERS) {
        if (!targetIds.has(c.id)) continue;
        const cur = nextCharacters[c.id] || createEmptyCharacterState();
        nextCharacters[c.id] = {
          ...cur,
          weekly: {
            furnace: false,
            altar: false,
            tower: false,
            voidArmor: false,
            voidAcc: false,
            abyssPath: false,
          },
          epicDungeon: {
            furnace: false,
            altar: false,
            tower: false,
          },
        };
      }
      return { ...prev, characters: nextCharacters };
    });
    showBanner(
      `Semanais limpas em lote para ${filteredCharacters.length} personagem(ns) exibido(s).`,
      snapshot
    );
  };

  const handleDragStart = (e, charId) => {
    setDraggedCharId(charId);
    try {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', charId);
    } catch {
      // ignora em ambientes restritos
    }
  };

  const handleDragOver = (e, targetId) => {
    e.preventDefault();
    if (dragOverCharId !== targetId) {
      setDragOverCharId(targetId);
    }
  };

  const handleDrop = (e, targetId) => {
    e.preventDefault();
    let sourceId = draggedCharId;
    if (!sourceId) {
      try {
        sourceId = e.dataTransfer.getData('text/plain');
      } catch {
        sourceId = null;
      }
    }
    setDraggedCharId(null);
    setDragOverCharId(null);

    if (!sourceId || sourceId === targetId) return;

    setSaveData((prev) => {
      const currentOrder = [...prev.characterOrder];
      const fromIdx = currentOrder.indexOf(sourceId);
      const toIdx = currentOrder.indexOf(targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      currentOrder.splice(fromIdx, 1);
      currentOrder.splice(toIdx, 0, sourceId);
      return {
        ...prev,
        characterOrder: currentOrder,
      };
    });
  };

  const handleDragEnd = () => {
    setDraggedCharId(null);
    setDragOverCharId(null);
  };

  const handleResetOrder = () => {
    const snapshot = saveData;
    setSaveData((prev) => ({
      ...prev,
      characterOrder: CHARACTERS.map((c) => c.id),
    }));
    showBanner('Ordem dos personagens restaurada para a ordem original.', snapshot);
  };

  const handleManualWeeklyReset = () => {
    const snapshot = saveData;
    const latestReset = getLatestWednesdayResetMs(Date.now());
    setSaveData((prev) => applyWeeklyResetToData(prev, Math.max(prev.lastWeeklyResetMs, latestReset)));
    setShowWeeklyResetConfirm(false);
    showBanner('Atividades semanais resetadas manualmente em todos os 25 personagens.', snapshot);
  };

  const handleExportJson = () => {
    try {
      const blob = new Blob([JSON.stringify(saveData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `gc-tracker-backup-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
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
        const snapshot = saveData;
        const parsed = JSON.parse(String(ev.target?.result || ''));
        const sanitized = sanitizeImportedData(parsed);
        setSaveData(sanitized);
        showBanner('Dados importados e validados com sucesso.', snapshot);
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
    const fresh = createInitialData();
    setSaveData(fresh);
    setShowWipeConfirm(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignora
    }
    showBanner('Todos os dados locais foram apagados e reiniciados.', snapshot);
  };

  const nextResetCountdown = formatCountdown(getNextWednesdayResetMs(nowMs) - nowMs);
  const compact = uiPrefs.compactMode;
  const cellPadY = compact ? 'py-1' : 'py-2';
  const activeCriteriaCols = WEEKLY_COLUMNS.filter((col) => Boolean(weeklyCriteria?.[col.key]));
  const effectiveCriteriaCols =
    activeCriteriaCols.length > 0 ? activeCriteriaCols : WEEKLY_COLUMNS;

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

  const renderWeeklyTab = () => (
    <div className="space-y-3">
      <div className="rounded-xl border border-zinc-800/90 bg-[#111827] px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-teal-300">
            Critérios para considerar a Semanal Completa
          </div>
          <p className="text-xs text-zinc-400">
            Marque quais missões definem que o personagem concluiu a semana (ex.: Torre + Void Armadura + Void Acessório).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {WEEKLY_COLUMNS.map((col) => {
            const active = Boolean(weeklyCriteria?.[col.key]);
            return (
              <button
                key={col.key}
                type="button"
                onClick={() => toggleWeeklyCriterion(col.key)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${
                  active
                    ? 'bg-teal-500/20 text-teal-200 border-teal-400/60 shadow-xs'
                    : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                {active ? '✓ ' : ''}
                {col.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setWeeklyCriteria({ ...DEFAULT_WEEKLY_CRITERIA })}
            className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 transition-colors"
          >
            Padrão (Torre + Voids)
          </button>
        </div>
      </div>

      <div className="overflow-x-auto max-h-[70vh] overflow-y-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
        <table className="w-full table-fixed border-collapse text-xs sm:text-sm">
          <thead className="sticky top-0 z-20 shadow-sm">
            <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
              <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[212px] border-r border-zinc-800/80">
                Personagem
              </th>
              {WEEKLY_COLUMNS.map((col) => {
                const isCriterion = Boolean(weeklyCriteria?.[col.key]);
                const allColChecked =
                  filteredCharacters.length > 0 &&
                  filteredCharacters.every((c) => Boolean(saveData.characters[c.id]?.weekly?.[col.key]));

                return (
                  <th key={col.key} className="py-3 px-2 text-center w-[124px] bg-[#0d1320]">
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="inline-flex items-center gap-1">
                        {col.label}
                        {isCriterion && (
                          <span
                            title="Faz parte do critério de semanal completa"
                            className="text-[10px] px-1 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/40 font-mono leading-none"
                          >
                            ★
                          </span>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const snapshot = saveData;
                          const nextVal = !allColChecked;
                          setSaveData((prev) => {
                            const nextCharacters = { ...prev.characters };
                            for (const c of filteredCharacters) {
                              const cur = nextCharacters[c.id] || createEmptyCharacterState();
                              nextCharacters[c.id] = {
                                ...cur,
                                weekly: { ...cur.weekly, [col.key]: nextVal },
                                epicDungeon:
                                  col.key === 'furnace' || col.key === 'altar' || col.key === 'tower'
                                    ? { ...cur.epicDungeon, [col.key]: nextVal }
                                    : cur.epicDungeon,
                              };
                            }
                            return { ...prev, characters: nextCharacters };
                          });
                          showBanner(
                            `${nextVal ? 'Marcado' : 'Desmarcado'} "${col.label}" para ${filteredCharacters.length} personagem(ns).`,
                            snapshot
                          );
                        }}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold normal-case tracking-normal border transition-colors ${
                          allColChecked
                            ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                            : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-indigo-600/25 hover:border-indigo-500/50 hover:text-white'
                        }`}
                      >
                        {allColChecked ? 'Limpar' : 'Todos'}
                      </button>
                    </div>
                  </th>
                );
              })}
              <th className="py-3 px-3 text-center w-[112px] bg-[#0d1320]">Critério</th>
              <th className="py-3 px-2 text-center w-[92px] bg-[#0d1320]">Linha</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {filteredCharacters.map((char) => {
              const st = saveData.characters[char.id];
              const w = st.weekly;
              const critDoneCount = effectiveCriteriaCols.filter((col) => w[col.key]).length;
              const isCriteriaComplete = isWeeklyCompleteForChar(w, weeklyCriteria);
              const allSixDone = WEEKLY_COLUMNS.every((col) => w[col.key]);

              const toggleWeeklyAndEpic = (field, nextVal) => {
                updateCharacter(char.id, (prev) => ({
                  ...prev,
                  weekly: { ...prev.weekly, [field]: nextVal },
                  epicDungeon:
                    field === 'furnace' || field === 'altar' || field === 'tower'
                      ? { ...prev.epicDungeon, [field]: nextVal }
                      : prev.epicDungeon,
                }));
              };

              const toggleRow = () => {
                const nextVal = !allSixDone;
                updateCharacter(char.id, (prev) => ({
                  ...prev,
                  weekly: {
                    ...prev.weekly,
                    furnace: nextVal,
                    altar: nextVal,
                    tower: nextVal,
                    voidArmor: nextVal,
                    voidAcc: nextVal,
                    abyssPath: nextVal,
                  },
                  epicDungeon: {
                    ...prev.epicDungeon,
                    furnace: nextVal,
                    altar: nextVal,
                    tower: nextVal,
                  },
                }));
              };

              return (
                <tr
                  key={char.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, char.id)}
                  onDragOver={(e) => handleDragOver(e, char.id)}
                  onDrop={(e) => handleDrop(e, char.id)}
                  onDragEnd={handleDragEnd}
                  className={`hover:bg-zinc-800/45 transition-colors ${
                    draggedCharId === char.id ? 'opacity-50' : ''
                  } ${dragOverCharId === char.id && draggedCharId !== char.id ? 'border-t-2 border-t-indigo-400' : ''}`}
                >
                  <td className={`${cellPadY} px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70`}>
                    <CharacterBadge
                      char={char}
                      isFavorite={Boolean(st.favorite)}
                      onToggleFavorite={() => toggleCharacterFavorite(char.id)}
                      compact={compact}
                      isDragging={draggedCharId === char.id}
                      isDragOver={dragOverCharId === char.id}
                    />
                  </td>
                  {WEEKLY_COLUMNS.map((col) => (
                    <td key={col.key} className={`${cellPadY} px-3 text-center`}>
                      <CheckBoxButton
                        checked={Boolean(w[col.key])}
                        onChange={(val) => toggleWeeklyAndEpic(col.key, val)}
                        compact={compact}
                      />
                    </td>
                  ))}
                  <td className={`${cellPadY} px-3 text-center`}>
                    <div className="inline-flex flex-col items-center gap-1">
                      <ProgressBadge
                        done={critDoneCount}
                        total={effectiveCriteriaCols.length}
                        compact={compact}
                      />
                      {isCriteriaComplete && (
                        <span className="text-[10px] font-semibold text-teal-300">
                          Completo
                        </span>
                      )}
                    </div>
                  </td>
                  <td className={`${cellPadY} px-2 text-center`}>
                    <button
                      type="button"
                      onClick={toggleRow}
                      className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                        allSixDone
                          ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                          : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:bg-emerald-600/25 hover:border-emerald-500/50'
                      }`}
                    >
                      {allSixDone ? 'Limpar' : 'Full'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderEarringsTab = () => {
    const LEG_EARRING_CORES = 150;
    const LEG_PIERCING_CORES = 150;
    const CHAOS_EARRING_CORES = 100;
    const CHAOS_EARRING_FRAGS = 200;
    const CHAOS_PIERCING_CORES = 100;
    const CHAOS_PIERCING_FRAGS = 200;

    const milestoneChecks = [
      { key: 'brincosLendarios', label: 'Brincos Lenda' },
      { key: 'piercingLendarios', label: 'Piercing Lenda' },
      { key: 'brincosCaos', label: 'Brincos Caos' },
      { key: 'piercingCaos', label: 'Piercing Caos' },
    ];

    const toggleMilestoneSync = (charId, key, nextVal) => {
      updateCharacter(charId, (prev) => ({
        ...prev,
        milestones: {
          ...prev.milestones,
          [key]: nextVal,
        },
      }));
    };

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#111827] border border-zinc-800/90 rounded-xl px-4 py-2.5 text-xs text-zinc-300">
          <span>
            <strong className="text-indigo-200">Lendário (1 cada):</strong> 150 Núcleos Dimensionais •{' '}
            <strong className="text-amber-200">Caos (1 cada):</strong> 100 Núcleos Dimensionais + 200 Fragmentos do Caos.
          </span>
          <span className="text-zinc-400">
            Use os botões <strong className="text-zinc-200">+1 / +5 / +10</strong> para registrar drops rapidamente.
          </span>
        </div>

        <div className="overflow-x-auto max-h-[72vh] overflow-y-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
          <table className="w-full border-collapse text-xs sm:text-sm">
            <thead className="sticky top-0 z-20 shadow-sm">
              <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
                <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[212px] border-r border-zinc-800/80">
                  Personagem
                </th>
                <th className="py-3 px-3 text-center bg-[#0d1320]">Núcleos Dim.</th>
                <th className="py-3 px-3 text-center bg-[#0d1320]">Frag. Caos</th>
                {milestoneChecks.map((mc) => (
                  <th key={mc.key} className="py-3 px-2.5 text-center bg-[#0d1320]">
                    {mc.label}
                  </th>
                ))}
                <th className="py-3 px-3 text-center bg-[#0d1320]">Falta Lendários</th>
                <th className="py-3 px-3 text-center bg-[#0d1320]">Falta Caos</th>
                <th className="py-3 px-3 text-center bg-[#0d1320]">Status Geral</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredCharacters.map((char) => {
                const st = saveData.characters[char.id];
                const er = st.earrings || {};
                const ms = st.milestones || {};

                const dimCores = er.dimensionalCores ?? er.legendaryEarringFrags ?? 0;
                const chaosFrags = er.chaosFragments ?? er.legendaryPiercingFrags ?? 0;

                const needLegEarring = ms.brincosLendarios ? 0 : 1;
                const needLegPiercing = ms.piercingLendarios ? 0 : 1;
                const needChaosEarring = ms.brincosCaos ? 0 : 1;
                const needChaosPiercing = ms.piercingCaos ? 0 : 1;

                const reqCores =
                  needLegEarring * LEG_EARRING_CORES +
                  needLegPiercing * LEG_PIERCING_CORES +
                  needChaosEarring * CHAOS_EARRING_CORES +
                  needChaosPiercing * CHAOS_PIERCING_CORES;

                const reqChaosFrags =
                  needChaosEarring * CHAOS_EARRING_FRAGS +
                  needChaosPiercing * CHAOS_PIERCING_FRAGS;

                const missingCores = Math.max(0, reqCores - dimCores);
                const missingChaos = Math.max(0, reqChaosFrags - chaosFrags);

                const legRemainingCount = needLegEarring + needLegPiercing;
                const chaosRemainingCount = needChaosEarring + needChaosPiercing;
                const allDone = missingCores === 0 && missingChaos === 0;

                const addDimCores = (delta) => {
                  const next = Math.max(0, dimCores + delta);
                  updateCharacter(char.id, (prev) => ({
                    ...prev,
                    earrings: {
                      ...prev.earrings,
                      dimensionalCores: next,
                      legendaryEarringFrags: next,
                    },
                  }));
                };

                const addChaosFrags = (delta) => {
                  const next = Math.max(0, chaosFrags + delta);
                  updateCharacter(char.id, (prev) => ({
                    ...prev,
                    earrings: {
                      ...prev.earrings,
                      chaosFragments: next,
                      legendaryPiercingFrags: next,
                    },
                  }));
                };

                return (
                  <tr
                    key={char.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, char.id)}
                    onDragOver={(e) => handleDragOver(e, char.id)}
                    onDrop={(e) => handleDrop(e, char.id)}
                    onDragEnd={handleDragEnd}
                    className={`hover:bg-zinc-800/45 transition-colors ${
                      draggedCharId === char.id ? 'opacity-50' : ''
                    } ${dragOverCharId === char.id && draggedCharId !== char.id ? 'border-t-2 border-t-indigo-400' : ''}`}
                  >
                    <td className={`${cellPadY} px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70`}>
                      <CharacterBadge
                        char={char}
                        isFavorite={Boolean(st.favorite)}
                        onToggleFavorite={() => toggleCharacterFavorite(char.id)}
                        compact={compact}
                        isDragging={draggedCharId === char.id}
                        isDragOver={dragOverCharId === char.id}
                      />
                    </td>
                    <td className={`${cellPadY} px-2.5 text-center border-r border-zinc-800/60`}>
                      <div className="inline-flex items-center gap-1">
                        <input
                          type="number"
                          min={0}
                          value={dimCores}
                          onChange={(e) => {
                            const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                            updateCharacter(char.id, (prev) => ({
                              ...prev,
                              earrings: {
                                ...prev.earrings,
                                dimensionalCores: val,
                                legendaryEarringFrags: val,
                              },
                            }));
                          }}
                          className="w-20 bg-zinc-950 border border-zinc-700/80 rounded-lg px-2 py-1 text-center font-mono text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                        />
                        {[1, 5, 10].map((inc) => (
                          <button
                            key={inc}
                            type="button"
                            onClick={() => addDimCores(inc)}
                            title={`Adicionar +${inc} Núcleos Dimensionais`}
                            className="px-1.5 py-1 rounded bg-indigo-500/15 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-400/35 font-mono text-[10px] font-semibold transition-colors"
                          >
                            +{inc}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className={`${cellPadY} px-2.5 text-center border-r border-zinc-800/60`}>
                      <div className="inline-flex items-center gap-1">
                        <input
                          type="number"
                          min={0}
                          value={chaosFrags}
                          onChange={(e) => {
                            const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                            updateCharacter(char.id, (prev) => ({
                              ...prev,
                              earrings: {
                                ...prev.earrings,
                                chaosFragments: val,
                                legendaryPiercingFrags: val,
                              },
                            }));
                          }}
                          className="w-20 bg-zinc-950 border border-zinc-700/80 rounded-lg px-2 py-1 text-center font-mono text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/60"
                        />
                        {[1, 5, 10].map((inc) => (
                          <button
                            key={inc}
                            type="button"
                            onClick={() => addChaosFrags(inc)}
                            title={`Adicionar +${inc} Fragmentos do Caos`}
                            className="px-1.5 py-1 rounded bg-amber-500/15 hover:bg-amber-500/30 text-amber-200 border border-amber-400/35 font-mono text-[10px] font-semibold transition-colors"
                          >
                            +{inc}
                          </button>
                        ))}
                      </div>
                    </td>
                    {milestoneChecks.map((mc) => (
                      <td key={mc.key} className={`${cellPadY} px-2 text-center border-r border-zinc-800/60`}>
                        <CheckBoxButton
                          checked={Boolean(ms[mc.key])}
                          onChange={(val) => toggleMilestoneSync(char.id, mc.key, val)}
                          title={`Sincronizado com Marcos: ${mc.label}`}
                          compact={compact}
                        />
                      </td>
                    ))}
                    <td className={`${cellPadY} px-2.5 text-center font-mono text-xs whitespace-nowrap border-r border-zinc-800/60`}>
                      {legRemainingCount === 0 ? (
                        <span className="px-2 py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          Concluído
                        </span>
                      ) : (
                        <span className="text-indigo-200">
                          {legRemainingCount} {legRemainingCount === 1 ? 'item' : 'itens'} (
                          {needLegEarring * LEG_EARRING_CORES + needLegPiercing * LEG_PIERCING_CORES} Núc.)
                        </span>
                      )}
                    </td>
                    <td className={`${cellPadY} px-2.5 text-center font-mono text-xs whitespace-nowrap border-r border-zinc-800/60`}>
                      {chaosRemainingCount === 0 ? (
                        <span className="px-2 py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          Concluído
                        </span>
                      ) : (
                        <span className="text-amber-200">
                          {chaosRemainingCount} {chaosRemainingCount === 1 ? 'item' : 'itens'} (
                          {needChaosEarring * CHAOS_EARRING_CORES + needChaosPiercing * CHAOS_PIERCING_CORES} Núc. /{' '}
                          {reqChaosFrags} Frag.)
                        </span>
                      )}
                    </td>
                    <td className={`${cellPadY} px-2.5 text-center font-mono text-xs whitespace-nowrap`}>
                      {allDone ? (
                        <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-400/50 font-semibold">
                          Pronto!
                        </span>
                      ) : (
                        <span className="text-zinc-300">
                          Falta <strong className="text-indigo-300">{missingCores.toLocaleString('pt-BR')}</strong> Núc. •{' '}
                          <strong className="text-amber-300">{missingChaos.toLocaleString('pt-BR')}</strong> Frag.
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderVoidSetTab = () => (
    <div className="overflow-x-auto max-h-[74vh] overflow-y-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
      <table className="w-full border-collapse text-xs sm:text-sm">
        <thead className="sticky top-0 z-20 shadow-sm">
          <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
            <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[212px] border-r border-zinc-800/80">
              Personagem
            </th>
            {VOID_SET_PIECES.map((piece) => {
              const allColChecked =
                filteredCharacters.length > 0 &&
                filteredCharacters.every((c) => Boolean(saveData.characters[c.id]?.voidSet?.[piece.key]));

              return (
                <th key={piece.key} className="py-3 px-3 text-center bg-[#0d1320]">
                  <div className="flex flex-col items-center gap-1.5">
                    <span>{piece.label}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const snapshot = saveData;
                        const nextVal = !allColChecked;
                        setSaveData((prev) => {
                          const nextCharacters = { ...prev.characters };
                          for (const c of filteredCharacters) {
                            const cur = nextCharacters[c.id] || createEmptyCharacterState();
                            nextCharacters[c.id] = {
                              ...cur,
                              voidSet: {
                                ...cur.voidSet,
                                [piece.key]: nextVal,
                              },
                            };
                          }
                          return { ...prev, characters: nextCharacters };
                        });
                        showBanner(
                          `${nextVal ? 'Marcado' : 'Desmarcado'} "${piece.label}" para ${filteredCharacters.length} personagem(ns).`,
                          snapshot
                        );
                      }}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold normal-case tracking-normal border transition-colors ${
                        allColChecked
                          ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                          : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-indigo-600/25 hover:border-indigo-500/50 hover:text-white'
                      }`}
                    >
                      {allColChecked ? 'Limpar' : 'Todos'}
                    </button>
                  </div>
                </th>
              );
            })}
            <th className="py-3 px-3 text-center bg-[#0d1320]">Peças</th>
            <th className="py-3 px-2 text-center w-[92px] bg-[#0d1320]">Linha</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/60">
          {filteredCharacters.map((char) => {
            const st = saveData.characters[char.id];
            const vs = st.voidSet || {};
            const count = VOID_SET_PIECES.filter((p) => vs[p.key]).length;
            const allRowDone = count === VOID_SET_PIECES.length;

            const toggleRow = () => {
              const nextVal = !allRowDone;
              updateCharacter(char.id, (prev) => {
                const nextSet = { ...prev.voidSet };
                for (const p of VOID_SET_PIECES) {
                  nextSet[p.key] = nextVal;
                }
                return { ...prev, voidSet: nextSet };
              });
            };

            return (
              <tr
                key={char.id}
                draggable
                onDragStart={(e) => handleDragStart(e, char.id)}
                onDragOver={(e) => handleDragOver(e, char.id)}
                onDrop={(e) => handleDrop(e, char.id)}
                onDragEnd={handleDragEnd}
                className={`hover:bg-zinc-800/45 transition-colors ${
                  draggedCharId === char.id ? 'opacity-50' : ''
                } ${dragOverCharId === char.id && draggedCharId !== char.id ? 'border-t-2 border-t-indigo-400' : ''}`}
              >
                <td className={`${cellPadY} px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70`}>
                  <CharacterBadge
                    char={char}
                    isFavorite={Boolean(st.favorite)}
                    onToggleFavorite={() => toggleCharacterFavorite(char.id)}
                    compact={compact}
                    isDragging={draggedCharId === char.id}
                    isDragOver={dragOverCharId === char.id}
                  />
                </td>
                {VOID_SET_PIECES.map((piece) => (
                  <td key={piece.key} className={`${cellPadY} px-3 text-center`}>
                    <CheckBoxButton
                      checked={Boolean(vs[piece.key])}
                      onChange={(val) =>
                        updateCharacter(char.id, (prev) => ({
                          ...prev,
                          voidSet: { ...prev.voidSet, [piece.key]: val },
                        }))
                      }
                      compact={compact}
                    />
                  </td>
                ))}
                <td className={`${cellPadY} px-3 text-center`}>
                  <ProgressBadge done={count} total={VOID_SET_PIECES.length} compact={compact} />
                </td>
                <td className={`${cellPadY} px-2 text-center`}>
                  <button
                    type="button"
                    onClick={toggleRow}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                      allRowDone
                        ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                        : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:bg-emerald-600/25 hover:border-emerald-500/50'
                    }`}
                  >
                    {allRowDone ? 'Limpar' : 'Full'}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  const renderVoidAccTab = () => (
    <div className="overflow-x-auto max-h-[74vh] overflow-y-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
      <table className="w-full border-collapse text-xs sm:text-sm">
        <thead className="sticky top-0 z-20 shadow-sm">
          <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
            <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[212px] border-r border-zinc-800/80">
              Personagem
            </th>
            {VOID_ACC_PIECES.map((piece) => {
              const allColChecked =
                filteredCharacters.length > 0 &&
                filteredCharacters.every((c) => Boolean(saveData.characters[c.id]?.voidAcc?.[piece.key]));

              return (
                <th key={piece.key} className="py-3 px-3 text-center bg-[#0d1320]">
                  <div className="flex flex-col items-center gap-1.5">
                    <span>{piece.label}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const snapshot = saveData;
                        const nextVal = !allColChecked;
                        setSaveData((prev) => {
                          const nextCharacters = { ...prev.characters };
                          for (const c of filteredCharacters) {
                            const cur = nextCharacters[c.id] || createEmptyCharacterState();
                            nextCharacters[c.id] = {
                              ...cur,
                              voidAcc: {
                                ...cur.voidAcc,
                                [piece.key]: nextVal,
                              },
                            };
                          }
                          return { ...prev, characters: nextCharacters };
                        });
                        showBanner(
                          `${nextVal ? 'Marcado' : 'Desmarcado'} "${piece.label}" para ${filteredCharacters.length} personagem(ns).`,
                          snapshot
                        );
                      }}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold normal-case tracking-normal border transition-colors ${
                        allColChecked
                          ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                          : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-indigo-600/25 hover:border-indigo-500/50 hover:text-white'
                      }`}
                    >
                      {allColChecked ? 'Limpar' : 'Todos'}
                    </button>
                  </div>
                </th>
              );
            })}
            <th className="py-3 px-3 text-center bg-[#0d1320]">Acessórios</th>
            <th className="py-3 px-2 text-center w-[92px] bg-[#0d1320]">Linha</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/60">
          {filteredCharacters.map((char) => {
            const st = saveData.characters[char.id];
            const va = st.voidAcc || {};
            const count = VOID_ACC_PIECES.filter((p) => va[p.key]).length;
            const allRowDone = count === VOID_ACC_PIECES.length;

            const toggleRow = () => {
              const nextVal = !allRowDone;
              updateCharacter(char.id, (prev) => {
                const nextAcc = { ...prev.voidAcc };
                for (const p of VOID_ACC_PIECES) {
                  nextAcc[p.key] = nextVal;
                }
                return { ...prev, voidAcc: nextAcc };
              });
            };

            return (
              <tr
                key={char.id}
                draggable
                onDragStart={(e) => handleDragStart(e, char.id)}
                onDragOver={(e) => handleDragOver(e, char.id)}
                onDrop={(e) => handleDrop(e, char.id)}
                onDragEnd={handleDragEnd}
                className={`hover:bg-zinc-800/45 transition-colors ${
                  draggedCharId === char.id ? 'opacity-50' : ''
                } ${dragOverCharId === char.id && draggedCharId !== char.id ? 'border-t-2 border-t-indigo-400' : ''}`}
              >
                <td className={`${cellPadY} px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70`}>
                  <CharacterBadge
                    char={char}
                    isFavorite={Boolean(st.favorite)}
                    onToggleFavorite={() => toggleCharacterFavorite(char.id)}
                    compact={compact}
                    isDragging={draggedCharId === char.id}
                    isDragOver={dragOverCharId === char.id}
                  />
                </td>
                {VOID_ACC_PIECES.map((piece) => (
                  <td key={piece.key} className={`${cellPadY} px-3 text-center`}>
                    <CheckBoxButton
                      checked={Boolean(va[piece.key])}
                      onChange={(val) =>
                        updateCharacter(char.id, (prev) => ({
                          ...prev,
                          voidAcc: { ...prev.voidAcc, [piece.key]: val },
                        }))
                      }
                      compact={compact}
                    />
                  </td>
                ))}
                <td className={`${cellPadY} px-3 text-center`}>
                  <ProgressBadge done={count} total={VOID_ACC_PIECES.length} compact={compact} />
                </td>
                <td className={`${cellPadY} px-2 text-center`}>
                  <button
                    type="button"
                    onClick={toggleRow}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                      allRowDone
                        ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                        : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:bg-emerald-600/25 hover:border-emerald-500/50'
                    }`}
                  >
                    {allRowDone ? 'Limpar' : 'Full'}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  const renderVoidCalcTab = () => {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#111827] border border-zinc-800/90 rounded-xl px-4 py-2.5 text-xs text-zinc-300">
          <span>
            <strong className="text-indigo-200">Cálculo automático:</strong> 2 fragmentos pela metade ={' '}
            <strong className="text-emerald-300">1 fragmento inteiro</strong> •{' '}
            <strong className="text-amber-300">40 fragmentos inteiros = 1 caixa</strong> (destacado em dourado).
          </span>
          <span className="text-zinc-400">
            Marcar <strong className="text-zinc-200">Fez essa semana?</strong> sincroniza com{' '}
            <strong className="text-teal-200">Semanais</strong>.
          </span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <div className="overflow-x-auto max-h-[70vh] overflow-y-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
            <div className="bg-[#0a0f1a] border-b border-zinc-800 py-2.5 px-3 text-center text-xs sm:text-sm font-bold uppercase tracking-wider text-indigo-200">
              Void Armaduras
            </div>
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead className="sticky top-0 z-20 shadow-sm">
                <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[188px] border-r border-zinc-800/80">
                    Personagem
                  </th>
                  <th className="py-2.5 px-2 text-center bg-[#0d1320]">Fragmentos inteiros</th>
                  <th className="py-2.5 px-2 text-center bg-[#0d1320]">Pela metade</th>
                  <th className="py-2.5 px-2 text-center bg-[#0d1320]">Total completo</th>
                  <th className="py-2.5 px-2 text-center bg-[#0d1320]">Fez essa semana?</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filteredCharacters.map((char) => {
                  const st = saveData.characters[char.id];
                  const vc = st.voidCalc || {};

                  const armorFull = vc.armorFull ?? 0;
                  const armorHalf = vc.armorHalf ?? 0;
                  const totalComplete = armorFull + Math.floor(armorHalf / 2);
                  const boxesCount = Math.floor(totalComplete / BOX_COST);
                  const isAtLeast40 = totalComplete >= BOX_COST;
                  const doneWeekly = Boolean(st.weekly?.voidArmor);

                  return (
                    <tr
                      key={`armor_${char.id}`}
                      draggable
                      onDragStart={(e) => handleDragStart(e, char.id)}
                      onDragOver={(e) => handleDragOver(e, char.id)}
                      onDrop={(e) => handleDrop(e, char.id)}
                      onDragEnd={handleDragEnd}
                      className={`hover:bg-zinc-800/45 transition-colors ${
                        draggedCharId === char.id ? 'opacity-50' : ''
                      } ${
                        dragOverCharId === char.id && draggedCharId !== char.id
                          ? 'border-t-2 border-t-indigo-400'
                          : ''
                      }`}
                    >
                      <td className={`${compact ? 'py-1' : 'py-1.5'} px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70`}>
                        <CharacterBadge
                          char={char}
                          isFavorite={Boolean(st.favorite)}
                          onToggleFavorite={() => toggleCharacterFavorite(char.id)}
                          compact={compact}
                          isDragging={draggedCharId === char.id}
                          isDragOver={dragOverCharId === char.id}
                        />
                      </td>
                      <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center`}>
                        <input
                          type="number"
                          min={0}
                          value={armorFull}
                          onChange={(e) => {
                            const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                            updateCharacter(char.id, (prev) => ({
                              ...prev,
                              voidCalc: { ...prev.voidCalc, armorFull: val },
                            }));
                          }}
                          className="w-16 bg-zinc-950 border border-zinc-700/80 rounded-lg px-2 py-1 text-center font-mono text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                        />
                      </td>
                      <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center`}>
                        <input
                          type="number"
                          min={0}
                          value={armorHalf}
                          onChange={(e) => {
                            const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                            updateCharacter(char.id, (prev) => ({
                              ...prev,
                              voidCalc: { ...prev.voidCalc, armorHalf: val },
                            }));
                          }}
                          className="w-16 bg-zinc-950 border border-zinc-700/80 rounded-lg px-2 py-1 text-center font-mono text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                        />
                      </td>
                      <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center font-mono text-xs whitespace-nowrap`}>
                        <span
                          title="40 fragmentos completos = 1 caixa"
                          className={`inline-block px-2.5 py-1 rounded-md border font-semibold ${
                            isAtLeast40
                              ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 ring-1 ring-amber-400/30'
                              : 'bg-zinc-900 text-zinc-200 border-zinc-800'
                          }`}
                        >
                          {boxesCount > 0
                            ? `${totalComplete} (${boxesCount} ${boxesCount === 1 ? 'caixa' : 'caixas'})`
                            : totalComplete}
                        </span>
                      </td>
                      <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center`}>
                        <CheckBoxButton
                          checked={doneWeekly}
                          onChange={(val) =>
                            updateCharacter(char.id, (prev) => ({
                              ...prev,
                              weekly: { ...prev.weekly, voidArmor: val },
                            }))
                          }
                          title="Sincronizado com Semanais (Void Armadura)"
                          compact={compact}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto max-h-[70vh] overflow-y-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
            <div className="bg-[#0a0f1a] border-b border-zinc-800 py-2.5 px-3 text-center text-xs sm:text-sm font-bold uppercase tracking-wider text-purple-200">
              Void Acessórios
            </div>
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead className="sticky top-0 z-20 shadow-sm">
                <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[188px] border-r border-zinc-800/80">
                    Personagem
                  </th>
                  <th className="py-2.5 px-2 text-center bg-[#0d1320]">Fragmentos inteiros</th>
                  <th className="py-2.5 px-2 text-center bg-[#0d1320]">Pela metade</th>
                  <th className="py-2.5 px-2 text-center bg-[#0d1320]">Total completo</th>
                  <th className="py-2.5 px-2 text-center bg-[#0d1320]">Fez essa semana?</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filteredCharacters.map((char) => {
                  const st = saveData.characters[char.id];
                  const vc = st.voidCalc || {};

                  const accFull = vc.accFull ?? 0;
                  const accHalf = vc.accHalf ?? 0;
                  const totalComplete = accFull + Math.floor(accHalf / 2);
                  const boxesCount = Math.floor(totalComplete / BOX_COST);
                  const isAtLeast40 = totalComplete >= BOX_COST;
                  const doneWeekly = Boolean(st.weekly?.voidAcc);

                  return (
                    <tr
                      key={`acc_${char.id}`}
                      draggable
                      onDragStart={(e) => handleDragStart(e, char.id)}
                      onDragOver={(e) => handleDragOver(e, char.id)}
                      onDrop={(e) => handleDrop(e, char.id)}
                      onDragEnd={handleDragEnd}
                      className={`hover:bg-zinc-800/45 transition-colors ${
                        draggedCharId === char.id ? 'opacity-50' : ''
                      } ${
                        dragOverCharId === char.id && draggedCharId !== char.id
                          ? 'border-t-2 border-t-indigo-400'
                          : ''
                      }`}
                    >
                      <td className={`${compact ? 'py-1' : 'py-1.5'} px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70`}>
                        <CharacterBadge
                          char={char}
                          isFavorite={Boolean(st.favorite)}
                          onToggleFavorite={() => toggleCharacterFavorite(char.id)}
                          compact={compact}
                          isDragging={draggedCharId === char.id}
                          isDragOver={dragOverCharId === char.id}
                        />
                      </td>
                      <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center`}>
                        <input
                          type="number"
                          min={0}
                          value={accFull}
                          onChange={(e) => {
                            const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                            updateCharacter(char.id, (prev) => ({
                              ...prev,
                              voidCalc: { ...prev.voidCalc, accFull: val },
                            }));
                          }}
                          className="w-16 bg-zinc-950 border border-zinc-700/80 rounded-lg px-2 py-1 text-center font-mono text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/60"
                        />
                      </td>
                      <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center`}>
                        <input
                          type="number"
                          min={0}
                          value={accHalf}
                          onChange={(e) => {
                            const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                            updateCharacter(char.id, (prev) => ({
                              ...prev,
                              voidCalc: { ...prev.voidCalc, accHalf: val },
                            }));
                          }}
                          className="w-16 bg-zinc-950 border border-zinc-700/80 rounded-lg px-2 py-1 text-center font-mono text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/60"
                        />
                      </td>
                      <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center font-mono text-xs whitespace-nowrap`}>
                        <span
                          title="40 fragmentos completos = 1 caixa"
                          className={`inline-block px-2.5 py-1 rounded-md border font-semibold ${
                            isAtLeast40
                              ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 ring-1 ring-amber-400/30'
                              : 'bg-zinc-900 text-zinc-200 border-zinc-800'
                          }`}
                        >
                          {boxesCount > 0
                            ? `${totalComplete} (${boxesCount} ${boxesCount === 1 ? 'caixa' : 'caixas'})`
                            : totalComplete}
                        </span>
                      </td>
                      <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center`}>
                        <CheckBoxButton
                          checked={doneWeekly}
                          onChange={(val) =>
                            updateCharacter(char.id, (prev) => ({
                              ...prev,
                              weekly: { ...prev.weekly, voidAcc: val },
                            }))
                          }
                          title="Sincronizado com Semanais (Void Acessório)"
                          compact={compact}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderAwakeningTab = () => {
    const totalAllSteps = D1_STEPS.length + D2_STEPS.length;
    const showD1 = awakeningView === 'all' || awakeningView === 'd1';
    const showD2 = awakeningView === 'all' || awakeningView === 'd2';

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#111827] border border-zinc-800/90 rounded-xl px-4 py-2.5 text-xs text-zinc-300">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              <strong className="text-indigo-300">Despertar 1 (D1)</strong> e{' '}
              <strong className="text-purple-300">Despertar 2 (D2)</strong>
            </span>
            <span className="text-zinc-600">•</span>
            <span>
              Ganho semanal: <strong className="text-emerald-300">100 pts</strong>
            </span>
            <span className="text-zinc-600">•</span>
            <span>
              Limite acumulado: <strong className="text-amber-300">200 pts</strong>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-950 p-0.5 text-[11px]">
              {[
                { id: 'all', label: 'D1 + D2' },
                { id: 'd1', label: 'Apenas D1' },
                { id: 'd2', label: 'Apenas D2' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAwakeningView(opt.id)}
                  className={`px-2 py-1 rounded-md font-semibold transition-colors ${
                    awakeningView === opt.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <span className="text-zinc-400 hidden lg:inline">
              Concluir todas as etapas marca automaticamente em <strong className="text-zinc-200">Marcos</strong>.
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div
            ref={awakeningTopScrollRef}
            onScroll={handleAwakeningTopScroll}
            className="overflow-x-auto rounded-lg border border-zinc-800/80 bg-[#0d1320]/90 h-3.5"
            title="Rolagem horizontal superior"
          >
            <div style={{ width: Math.max(awakeningScrollWidth, 1), height: '1px' }} />
          </div>

          <div
            ref={awakeningTableScrollRef}
            onScroll={handleAwakeningTableScroll}
            className="overflow-x-auto max-h-[72vh] overflow-y-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20"
          >
            <table ref={awakeningTableRef} className="w-full border-collapse text-xs sm:text-sm">
              <thead className="sticky top-0 z-20 shadow-sm">
                <tr className="bg-[#090d16] border-b border-zinc-800 text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-2 px-3 text-left sticky left-0 bg-[#090d16] z-30 border-r border-zinc-800/80 text-zinc-400">
                    Trilha
                  </th>
                  {showD1 && (
                    <th
                      colSpan={D1_STEPS.length + 3}
                      className="py-2 px-3 text-center text-indigo-300 border-r border-zinc-800 bg-indigo-950/25"
                    >
                      Despertar 1 (D1 — 13 etapas)
                    </th>
                  )}
                  {showD2 && (
                    <th
                      colSpan={D2_STEPS.length + 3}
                      className="py-2 px-3 text-center text-purple-300 border-r border-zinc-800 bg-purple-950/25"
                    >
                      Despertar 2 (D2 — 9 etapas)
                    </th>
                  )}
                  <th className="py-2 px-2 text-center text-zinc-400 bg-[#090d16]">Geral</th>
                </tr>
                <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
                  <th className="py-2.5 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[212px] border-r border-zinc-800/80">
                    Personagem
                  </th>

                  {showD1 && (
                    <>
                      {D1_STEPS.map((step, idx) => {
                        const allColChecked =
                          filteredCharacters.length > 0 &&
                          filteredCharacters.every((c) => Boolean(saveData.characters[c.id]?.awakening?.d1Checks?.[idx]));

                        return (
                          <th key={step.id} className="py-2 px-1.5 text-center min-w-[62px] bg-[#0d1320]">
                            <div className="flex flex-col items-center gap-1">
                              <span
                                className={`text-[10px] font-bold ${
                                  step.type === 'Skill' ? 'text-amber-300' : 'text-sky-300'
                                }`}
                              >
                                {step.type}
                              </span>
                              <span className="text-[10px] font-mono text-zinc-400 normal-case">
                                {step.cost}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const snapshot = saveData;
                                  const nextVal = !allColChecked;
                                  setSaveData((prev) => {
                                    const nextCharacters = { ...prev.characters };
                                    for (const c of filteredCharacters) {
                                      const cur = nextCharacters[c.id] || createEmptyCharacterState();
                                      const prevChecks = Array.isArray(cur.awakening?.d1Checks)
                                        ? [...cur.awakening.d1Checks]
                                        : D1_STEPS.map(() => false);
                                      prevChecks[idx] = nextVal;
                                      const allD1Done = prevChecks.every(Boolean);
                                      nextCharacters[c.id] = {
                                        ...cur,
                                        awakening: {
                                          ...cur.awakening,
                                          d1Checks: prevChecks,
                                        },
                                        milestones: {
                                          ...cur.milestones,
                                          despertar1: allD1Done,
                                        },
                                      };
                                    }
                                    return { ...prev, characters: nextCharacters };
                                  });
                                  showBanner(
                                    `${nextVal ? 'Marcada' : 'Desmarcada'} D1 etapa ${idx + 1} (${step.type}) para ${filteredCharacters.length} personagem(ns).`,
                                    snapshot
                                  );
                                }}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold normal-case tracking-normal border transition-colors ${
                                  allColChecked
                                    ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                                    : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-indigo-600/25 hover:border-indigo-500/50 hover:text-white'
                                }`}
                              >
                                {allColChecked ? 'Limpar' : 'Todos'}
                              </button>
                            </div>
                          </th>
                        );
                      })}
                      <th className="py-2.5 px-2 text-center min-w-[76px] bg-[#0d1320]">D1 Etapas</th>
                      <th className="py-2.5 px-2 text-center min-w-[88px] bg-[#0d1320]">
                        D1 Sems.
                      </th>
                      <th className="py-2.5 px-2 text-center min-w-[78px] bg-[#0d1320] border-r border-zinc-800">
                        D1 Linha
                      </th>
                    </>
                  )}

                  {showD2 && (
                    <>
                      {D2_STEPS.map((step, idx) => {
                        const allColChecked =
                          filteredCharacters.length > 0 &&
                          filteredCharacters.every((c) => Boolean(saveData.characters[c.id]?.awakening?.d2Checks?.[idx]));

                        return (
                          <th key={step.id} className="py-2 px-1.5 text-center min-w-[62px] bg-[#0d1320]">
                            <div className="flex flex-col items-center gap-1">
                              <span
                                className={`text-[10px] font-bold ${
                                  step.type === 'Skill' ? 'text-amber-300' : 'text-purple-300'
                                }`}
                              >
                                {step.type}
                              </span>
                              <span className="text-[10px] font-mono text-zinc-400 normal-case">
                                {step.cost}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const snapshot = saveData;
                                  const nextVal = !allColChecked;
                                  setSaveData((prev) => {
                                    const nextCharacters = { ...prev.characters };
                                    for (const c of filteredCharacters) {
                                      const cur = nextCharacters[c.id] || createEmptyCharacterState();
                                      const prevChecks = Array.isArray(cur.awakening?.d2Checks)
                                        ? [...cur.awakening.d2Checks]
                                        : D2_STEPS.map(() => false);
                                      prevChecks[idx] = nextVal;
                                      const allD2Done = prevChecks.every(Boolean);
                                      nextCharacters[c.id] = {
                                        ...cur,
                                        awakening: {
                                          ...cur.awakening,
                                          d2Checks: prevChecks,
                                        },
                                        milestones: {
                                          ...cur.milestones,
                                          despertar2: allD2Done,
                                        },
                                      };
                                    }
                                    return { ...prev, characters: nextCharacters };
                                  });
                                  showBanner(
                                    `${nextVal ? 'Marcada' : 'Desmarcada'} D2 etapa ${idx + 1} (${step.type}) para ${filteredCharacters.length} personagem(ns).`,
                                    snapshot
                                  );
                                }}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold normal-case tracking-normal border transition-colors ${
                                  allColChecked
                                    ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                                    : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-purple-600/25 hover:border-purple-500/50 hover:text-white'
                                }`}
                              >
                                {allColChecked ? 'Limpar' : 'Todos'}
                              </button>
                            </div>
                          </th>
                        );
                      })}
                      <th className="py-2.5 px-2 text-center min-w-[76px] bg-[#0d1320]">D2 Etapas</th>
                      <th className="py-2.5 px-2 text-center min-w-[88px] bg-[#0d1320]">
                        D2 Sems.
                      </th>
                      <th className="py-2.5 px-2 text-center min-w-[78px] bg-[#0d1320] border-r border-zinc-800">
                        D2 Linha
                      </th>
                    </>
                  )}

                  <th className="py-2.5 px-2 text-center w-[92px] bg-[#0d1320]">Linha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filteredCharacters.map((char) => {
                  const st = saveData.characters[char.id];
                  const d1Checks = Array.isArray(st.awakening?.d1Checks)
                    ? st.awakening.d1Checks
                    : D1_STEPS.map(() => false);
                  const d2Checks = Array.isArray(st.awakening?.d2Checks)
                    ? st.awakening.d2Checks
                    : D2_STEPS.map(() => false);

                  const d1Done = d1Checks.filter(Boolean).length;
                  const d2Done = d2Checks.filter(Boolean).length;
                  const allD1Done = d1Done === D1_STEPS.length;
                  const allD2Done = d2Done === D2_STEPS.length;
                  const totalDone = d1Done + d2Done;
                  const allRowDone = totalDone === totalAllSteps;

                  const d1WeeksLeft = calculateAwakeningWeeksRemaining(D1_STEPS, d1Checks);
                  const d2WeeksLeft = calculateAwakeningWeeksRemaining(D2_STEPS, d2Checks);

                  const toggleStep = (track, stepIdx, nextVal) => {
                    updateCharacter(char.id, (prev) => {
                      const isD1Track = track === 'd1';
                      const trackSteps = isD1Track ? D1_STEPS : D2_STEPS;
                      const cKey = isD1Track ? 'd1Checks' : 'd2Checks';
                      const mKey = isD1Track ? 'despertar1' : 'despertar2';
                      const prevChecks = Array.isArray(prev.awakening?.[cKey])
                        ? [...prev.awakening[cKey]]
                        : trackSteps.map(() => false);
                      prevChecks[stepIdx] = nextVal;
                      const allTrackDone = prevChecks.every(Boolean);

                      return {
                        ...prev,
                        awakening: {
                          ...prev.awakening,
                          [cKey]: prevChecks,
                        },
                        milestones: {
                          ...prev.milestones,
                          [mKey]: allTrackDone,
                        },
                      };
                    });
                  };

                  const toggleTrackRow = (track) => {
                    const isD1Track = track === 'd1';
                    const trackSteps = isD1Track ? D1_STEPS : D2_STEPS;
                    const cKey = isD1Track ? 'd1Checks' : 'd2Checks';
                    const mKey = isD1Track ? 'despertar1' : 'despertar2';
                    const nextVal = isD1Track ? !allD1Done : !allD2Done;

                    updateCharacter(char.id, (prev) => ({
                      ...prev,
                      awakening: {
                        ...prev.awakening,
                        [cKey]: trackSteps.map(() => nextVal),
                      },
                      milestones: {
                        ...prev.milestones,
                        [mKey]: nextVal,
                      },
                    }));
                  };

                  const toggleFullRow = () => {
                    const nextVal = !allRowDone;
                    updateCharacter(char.id, (prev) => ({
                      ...prev,
                      awakening: {
                        ...prev.awakening,
                        d1Checks: D1_STEPS.map(() => nextVal),
                        d2Checks: D2_STEPS.map(() => nextVal),
                      },
                      milestones: {
                        ...prev.milestones,
                        despertar1: nextVal,
                        despertar2: nextVal,
                      },
                    }));
                  };

                  return (
                    <tr
                      key={char.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, char.id)}
                      onDragOver={(e) => handleDragOver(e, char.id)}
                      onDrop={(e) => handleDrop(e, char.id)}
                      onDragEnd={handleDragEnd}
                      className={`hover:bg-zinc-800/45 transition-colors ${
                        draggedCharId === char.id ? 'opacity-50' : ''
                      } ${dragOverCharId === char.id && draggedCharId !== char.id ? 'border-t-2 border-t-indigo-400' : ''}`}
                    >
                      <td className={`${cellPadY} px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70`}>
                        <CharacterBadge
                          char={char}
                          isFavorite={Boolean(st.favorite)}
                          onToggleFavorite={() => toggleCharacterFavorite(char.id)}
                          compact={compact}
                          isDragging={draggedCharId === char.id}
                          isDragOver={dragOverCharId === char.id}
                        />
                      </td>

                      {showD1 && (
                        <>
                          {D1_STEPS.map((step, idx) => (
                            <td key={step.id} className={`${cellPadY} px-1.5 text-center`}>
                              <CheckBoxButton
                                checked={Boolean(d1Checks[idx])}
                                onChange={(val) => toggleStep('d1', idx, val)}
                                title={`D1 ${step.type} (${step.cost} pts)`}
                                compact={compact}
                              />
                            </td>
                          ))}
                          <td className={`${cellPadY} px-2 text-center`}>
                            <ProgressBadge done={d1Done} total={D1_STEPS.length} compact={compact} />
                          </td>
                          <td className={`${cellPadY} px-2 text-center font-mono text-xs`}>
                            {d1WeeksLeft === 0 ? (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-400/50 font-semibold">
                                OK
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-200 border border-indigo-400/35 font-semibold">
                                {d1WeeksLeft} {d1WeeksLeft === 1 ? 'sem.' : 'sems.'}
                              </span>
                            )}
                          </td>
                          <td className={`${cellPadY} px-2 text-center border-r border-zinc-800/80`}>
                            <button
                              type="button"
                              onClick={() => toggleTrackRow('d1')}
                              title={
                                allD1Done
                                  ? `Limpar Despertar 1 de ${char.name}`
                                  : `Marcar Despertar 1 Full de ${char.name}`
                              }
                              className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                                allD1Done
                                  ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                                  : 'bg-indigo-950/50 text-indigo-200 border-indigo-500/40 hover:bg-indigo-600/30 hover:text-white'
                              }`}
                            >
                              {allD1Done ? 'Limpar' : 'Full'}
                            </button>
                          </td>
                        </>
                      )}

                      {showD2 && (
                        <>
                          {D2_STEPS.map((step, idx) => (
                            <td key={step.id} className={`${cellPadY} px-1.5 text-center`}>
                              <CheckBoxButton
                                checked={Boolean(d2Checks[idx])}
                                onChange={(val) => toggleStep('d2', idx, val)}
                                title={`D2 ${step.type} (${step.cost} pts)`}
                                compact={compact}
                              />
                            </td>
                          ))}
                          <td className={`${cellPadY} px-2 text-center`}>
                            <ProgressBadge done={d2Done} total={D2_STEPS.length} compact={compact} />
                          </td>
                          <td className={`${cellPadY} px-2 text-center font-mono text-xs`}>
                            {d2WeeksLeft === 0 ? (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-400/50 font-semibold">
                                OK
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-200 border border-purple-400/35 font-semibold">
                                {d2WeeksLeft} {d2WeeksLeft === 1 ? 'sem.' : 'sems.'}
                              </span>
                            )}
                          </td>
                          <td className={`${cellPadY} px-2 text-center border-r border-zinc-800/80`}>
                            <button
                              type="button"
                              onClick={() => toggleTrackRow('d2')}
                              title={
                                allD2Done
                                  ? `Limpar Despertar 2 de ${char.name}`
                                  : `Marcar Despertar 2 Full de ${char.name}`
                              }
                              className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                                allD2Done
                                  ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                                  : 'bg-purple-950/50 text-purple-200 border-purple-500/40 hover:bg-purple-600/30 hover:text-white'
                              }`}
                            >
                              {allD2Done ? 'Limpar' : 'Full'}
                            </button>
                          </td>
                        </>
                      )}

                      <td className={`${cellPadY} px-2 text-center`}>
                        <button
                          type="button"
                          onClick={toggleFullRow}
                          title={
                            allRowDone
                              ? `Desmarcar D1 e D2 de ${char.name}`
                              : `Concluir D1 e D2 de ${char.name}`
                          }
                          className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                            allRowDone
                              ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                              : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:bg-emerald-600/25 hover:border-emerald-500/50'
                          }`}
                        >
                          {allRowDone ? 'Limpar' : 'Full'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderRunesTab = () => (
    <div className="overflow-x-auto max-h-[74vh] overflow-y-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
      <table className="w-full border-collapse text-xs sm:text-sm">
        <thead className="sticky top-0 z-20 shadow-sm">
          <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
            <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[212px] border-r border-zinc-800/80">
              Personagem
            </th>
            {[0, 1, 2, 3, 4].map((idx) => (
              <th key={idx} className="py-3 px-3 text-center bg-[#0d1320]">
                <RuneHeaderIcon index={idx} />
              </th>
            ))}
            <th className="py-3 px-3 text-center bg-[#0d1320]">Runas</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/60">
          {filteredCharacters.map((char) => {
            const st = saveData.characters[char.id];
            const runes = Array.isArray(st.wrathRunes) ? st.wrathRunes : [false, false, false, false, false];
            const count = runes.filter(Boolean).length;

            return (
              <tr
                key={char.id}
                draggable
                onDragStart={(e) => handleDragStart(e, char.id)}
                onDragOver={(e) => handleDragOver(e, char.id)}
                onDrop={(e) => handleDrop(e, char.id)}
                onDragEnd={handleDragEnd}
                className={`hover:bg-zinc-800/45 transition-colors ${
                  draggedCharId === char.id ? 'opacity-50' : ''
                } ${dragOverCharId === char.id && draggedCharId !== char.id ? 'border-t-2 border-t-indigo-400' : ''}`}
              >
                <td className={`${cellPadY} px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70`}>
                  <CharacterBadge
                    char={char}
                    isFavorite={Boolean(st.favorite)}
                    onToggleFavorite={() => toggleCharacterFavorite(char.id)}
                    compact={compact}
                    isDragging={draggedCharId === char.id}
                    isDragOver={dragOverCharId === char.id}
                  />
                </td>
                {[0, 1, 2, 3, 4].map((idx) => (
                  <td key={idx} className={`${cellPadY} px-3 text-center`}>
                    <CheckBoxButton
                      checked={Boolean(runes[idx])}
                      onChange={(val) =>
                        updateCharacter(char.id, (prev) => {
                          const nextRunes = [...(prev.wrathRunes || [false, false, false, false, false])];
                          nextRunes[idx] = val;
                          return { ...prev, wrathRunes: nextRunes };
                        })
                      }
                      compact={compact}
                    />
                  </td>
                ))}
                <td className={`${cellPadY} px-3 text-center`}>
                  <ProgressBadge done={count} total={5} compact={compact} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  const renderMilestonesTab = () => {
    const milestoneCols = [
      { key: 'arma17', label: 'Arma +17' },
      { key: 'andar30', label: 'Andar 30' },
      { key: 'quatroSkill', label: '4 Skill' },
      { key: 'esquiva2', label: 'Esquiva 2' },
      { key: 'despertar1', label: 'Despertar 1' },
      { key: 'despertar2', label: 'Despertar 2' },
      ...MILESTONE_KEYS.filter(
        (m) =>
          ![
            'arma17',
            'andar30',
            'quatroSkill',
            'esquiva2',
            'despertar1',
            'despertar2',
          ].includes(m.key)
      ),
    ];

    return (
      <div className="space-y-1.5">
        <div
          ref={milestonesTopScrollRef}
          onScroll={handleMilestonesTopScroll}
          className="overflow-x-auto rounded-lg border border-zinc-800/80 bg-[#0d1320]/90 h-3.5"
          title="Rolagem horizontal superior"
        >
          <div style={{ width: Math.max(milestonesScrollWidth, 1), height: '1px' }} />
        </div>

        <div
          ref={milestonesTableScrollRef}
          onScroll={handleMilestonesTableScroll}
          className="overflow-x-auto max-h-[72vh] overflow-y-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20"
        >
          <table ref={milestonesTableRef} className="w-full border-collapse text-xs sm:text-sm">
            <thead className="sticky top-0 z-20 shadow-sm">
              <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
                <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[212px] border-r border-zinc-800/80">
                  Personagem
                </th>
                <th className="py-3 px-3 text-center bg-[#0d1320]">Poder</th>
                {milestoneCols.map((m) => {
                  const allColChecked =
                    filteredCharacters.length > 0 &&
                    filteredCharacters.every((c) => Boolean(saveData.characters[c.id]?.milestones?.[m.key]));

                  return (
                    <th key={m.key} className="py-3 px-2.5 text-center bg-[#0d1320]">
                      <div className="flex flex-col items-center gap-1.5">
                        <span>{m.label}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const snapshot = saveData;
                            const nextVal = !allColChecked;
                            setSaveData((prev) => {
                              const nextCharacters = { ...prev.characters };
                              for (const c of filteredCharacters) {
                                const cur = nextCharacters[c.id] || createEmptyCharacterState();
                                nextCharacters[c.id] = {
                                  ...cur,
                                  milestones: {
                                    ...cur.milestones,
                                    [m.key]: nextVal,
                                  },
                                };
                              }
                              return { ...prev, characters: nextCharacters };
                            });
                            showBanner(
                              `${nextVal ? 'Marcado' : 'Desmarcado'} "${m.label}" para ${filteredCharacters.length} personagem(ns).`,
                              snapshot
                            );
                          }}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold normal-case tracking-normal border transition-colors ${
                            allColChecked
                              ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                              : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-indigo-600/25 hover:border-indigo-500/50 hover:text-white'
                          }`}
                        >
                          {allColChecked ? 'Limpar' : 'Todos'}
                        </button>
                      </div>
                    </th>
                  );
                })}
                <th className="py-3 px-3 text-center bg-[#0d1320]">Marcos</th>
                <th className="py-3 px-2 text-center w-[92px] bg-[#0d1320]">Linha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredCharacters.map((char) => {
                const st = saveData.characters[char.id];
                const ms = st.milestones || {};
                const count = milestoneCols.filter((m) => ms[m.key]).length;
                const allRowDone = count === milestoneCols.length;

                const toggleRow = () => {
                  const nextVal = !allRowDone;
                  updateCharacter(char.id, (prev) => {
                    const nextMilestones = { ...prev.milestones };
                    for (const m of milestoneCols) {
                      nextMilestones[m.key] = nextVal;
                    }
                    return { ...prev, milestones: nextMilestones };
                  });
                };

                return (
                  <tr
                    key={char.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, char.id)}
                    onDragOver={(e) => handleDragOver(e, char.id)}
                    onDrop={(e) => handleDrop(e, char.id)}
                    onDragEnd={handleDragEnd}
                    className={`hover:bg-zinc-800/45 transition-colors ${
                      draggedCharId === char.id ? 'opacity-50' : ''
                    } ${dragOverCharId === char.id && draggedCharId !== char.id ? 'border-t-2 border-t-indigo-400' : ''}`}
                  >
                    <td className={`${cellPadY} px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70`}>
                      <CharacterBadge
                        char={char}
                        isFavorite={Boolean(st.favorite)}
                        onToggleFavorite={() => toggleCharacterFavorite(char.id)}
                        compact={compact}
                        isDragging={draggedCharId === char.id}
                        isDragOver={dragOverCharId === char.id}
                      />
                    </td>
                    <td className={`${cellPadY} px-2 text-center`}>
                      <PowerSelect
                        value={st.powerRange}
                        onChange={(val) => setCharacterPowerRange(char.id, val)}
                      />
                    </td>
                    {milestoneCols.map((m) => (
                      <td key={m.key} className={`${cellPadY} px-2 text-center`}>
                        <CheckBoxButton
                          checked={Boolean(ms[m.key])}
                          onChange={(val) =>
                            updateCharacter(char.id, (prev) => ({
                              ...prev,
                              milestones: { ...prev.milestones, [m.key]: val },
                            }))
                          }
                          compact={compact}
                        />
                      </td>
                    ))}
                    <td className={`${cellPadY} px-3 text-center`}>
                      <ProgressBadge done={count} total={milestoneCols.length} compact={compact} />
                    </td>
                    <td className={`${cellPadY} px-2 text-center`}>
                      <button
                        type="button"
                        onClick={toggleRow}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                          allRowDone
                            ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                            : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:bg-emerald-600/25 hover:border-emerald-500/50'
                        }`}
                      >
                        {allRowDone ? 'Limpar' : 'Full'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderSettingsTab = () => (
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
            onClick={handleResetOrder}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border border-zinc-700 transition-colors"
          >
            Ordem Original
          </button>
          <button
            type="button"
            onClick={() => setShowWeeklyResetConfirm(true)}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-400/40 transition-colors"
          >
            Reset Semanal
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600/25 hover:bg-indigo-600/35 text-indigo-200 border border-indigo-400/45 transition-colors"
          >
            Exportar JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-200 border border-emerald-400/45 transition-colors"
          >
            Importar JSON
          </button>
          <button
            type="button"
            onClick={() => setShowWipeConfirm(true)}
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
            onClick={() => setShowCloudTutorial(true)}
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
              onClick={pullFromCloud}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-zinc-100 border border-zinc-700 transition-colors"
            >
              {cloudBusy ? 'Aguarde...' : 'Carregar da Nuvem'}
            </button>
            <button
              type="button"
              disabled={cloudBusy}
              onClick={() => pushToCloud(saveData, { silent: false })}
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
            onClick={handleCopyAccountSummary}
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

  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    onlyPendingWeekly ||
    onlyFavorites ||
    powerFilter !== 'all' ||
    sortCriteria !== 'custom';

  return (
    <div className="min-h-screen bg-[#090d16] text-zinc-100 flex flex-col">
      <header className="bg-[#0d1320]/95 backdrop-blur-md border-b border-zinc-800/90 shadow-md">
        <div className="max-w-[1640px] mx-auto px-3 sm:px-6 py-3 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              {!titleImgError ? (
                <img
                  src={TITLE_ICON_SRC}
                  alt="Grand Chase Tracker"
                  onError={() => setTitleImgError(true)}
                  className="w-8 h-8 rounded-lg object-cover border border-zinc-700/80 shrink-0"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-400/50 text-indigo-100 flex items-center justify-center text-xs font-extrabold tracking-tight shrink-0"
                >
                  GC
                </div>
              )}
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                Grand Chase Tracker
              </h1>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                25 Chars
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Reset semanal automático toda{' '}
              <strong className="text-zinc-200">Quarta-feira às 03:00 BRT</strong> • Próximo reset em{' '}
              <span className="font-mono text-amber-300">{nextResetCountdown}</span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2">
            <div className="flex items-center gap-2">
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    setSearchQuery('');
                    e.currentTarget.blur();
                  }
                }}
                placeholder="Buscar personagem... (/)"
                className="bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 flex-1 sm:flex-none sm:w-48"
              />
              <button
                type="button"
                onClick={() => setShowMobileFilters((v) => !v)}
                className={`sm:hidden px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors shrink-0 ${
                  showMobileFilters || hasActiveFilter
                    ? 'bg-indigo-600/25 text-indigo-200 border-indigo-400/50'
                    : 'bg-zinc-950 text-zinc-300 border-zinc-800'
                }`}
              >
                {showMobileFilters ? 'Ocultar filtros' : `Filtros${hasActiveFilter ? ' •' : ''}`}
              </button>
            </div>

            <div className={`${showMobileFilters ? 'flex' : 'hidden'} sm:flex flex-wrap items-center gap-2`}>
              <button
                type="button"
                onClick={() => setOnlyPendingWeekly((v) => !v)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  onlyPendingWeekly
                    ? 'bg-teal-600/25 text-teal-200 border-teal-400/60'
                    : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                }`}
                title="Mostrar apenas personagens com semanais pendentes"
              >
                Pendentes Semana
              </button>

              <button
                type="button"
                onClick={() => setOnlyFavorites((v) => !v)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  onlyFavorites
                    ? 'bg-amber-500/20 text-amber-200 border-amber-400/60'
                    : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                }`}
                title="Mostrar apenas personagens marcados com estrela"
              >
                ★ Favoritos ({accountSummary.favoritesCount})
              </button>

              <select
                value={powerFilter}
                onChange={(e) => setPowerFilter(e.target.value)}
                title="Filtrar exibição por faixa mínima de poder e rotas de farm"
                className="bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 cursor-pointer"
              >
                {HEADER_POWER_FILTERS.map((pf) => (
                  <option key={pf.id} value={pf.id}>
                    {pf.label}
                  </option>
                ))}
              </select>

              <select
                value={sortCriteria}
                onChange={(e) => setSortCriteria(e.target.value)}
                title="Ordenar exibição sem alterar sua ordem personalizada"
                className="bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 cursor-pointer"
              >
                <option value="custom">Ordenar: Personalizada</option>
                <option value="power_desc">Ordenar: Maior Poder</option>
                <option value="weekly_pending">Ordenar: Mais Semanais Pendentes</option>
                <option value="awakening_weeks">Ordenar: Menos Semanas Despertar</option>
              </select>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setOnlyPendingWeekly(false);
                    setOnlyFavorites(false);
                    setPowerFilter('all');
                    setSortCriteria('custom');
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-500/15 text-rose-200 border border-rose-400/40 hover:bg-rose-500/25 transition-colors"
                >
                  Limpar filtros
                </button>
              )}

              <button
                type="button"
                onClick={() => setUiPrefs((p) => ({ ...p, compactMode: !p.compactMode }))}
                title="Alternar densidade das linhas da tabela"
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  uiPrefs.compactMode
                    ? 'bg-indigo-600/25 text-indigo-200 border-indigo-400/50'
                    : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                {uiPrefs.compactMode ? 'Densidade: Compacta' : 'Densidade: Confortável'}
              </button>

              <button
                type="button"
                onClick={() => setUiPrefs((p) => ({ ...p, showDashboard: !p.showDashboard }))}
                title="Mostrar ou ocultar os cards de resumo"
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-950 text-zinc-400 hover:text-zinc-200 border border-zinc-800 hover:border-zinc-700 transition-colors"
              >
                {uiPrefs.showDashboard ? 'Ocultar Resumo' : 'Mostrar Resumo'}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJsonFile}
              className="hidden"
            />
          </div>
        </div>

        <div className="max-w-[1640px] mx-auto px-3 sm:px-6 pb-3 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400 sm:min-h-[26px]">
            <span className="hidden sm:inline">
              Dica: aperte a tecla{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-700 font-mono text-[10px] text-zinc-200">
                1
              </kbd>{' '}
              a{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-700 font-mono text-[10px] text-zinc-200">
                9
              </kbd>{' '}
              correspondente para ir direto para a aba.
            </span>

            {activeTab === 'weekly' && filteredCharacters.length > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase tracking-wider text-zinc-500">
                  Lote ({filteredCharacters.length}):
                </span>
                <button
                  type="button"
                  onClick={handleBulkCompleteDisplayedWeekly}
                  className="px-2 py-0.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-400/40 text-[11px] font-semibold transition-colors"
                >
                  Marcar Semana Full
                </button>
                <button
                  type="button"
                  onClick={() => setShowBulkClearConfirm(true)}
                  className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 text-[11px] font-semibold transition-colors"
                >
                  Limpar Semana
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {TABS.map((tab, idx) => {
              const tabNumber = idx + 1;
              const active = activeTab === tab.id;
              const isWeekly = tab.id === 'weekly';
              const tabClass = active
                ? isWeekly
                  ? 'bg-teal-600/90 text-white border-teal-400/75 shadow-sm shadow-teal-600/30'
                  : 'bg-indigo-600 text-white border-indigo-400/70 shadow-sm shadow-indigo-600/30'
                : 'bg-[#111827] text-zinc-300 border-zinc-800/90 hover:bg-zinc-800/70 hover:text-white';

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  title={`Atalho: tecla ${tabNumber}`}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-medium whitespace-nowrap transition-all border ${tabClass}`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                      active
                        ? 'bg-black/25 text-white border-white/25'
                        : 'bg-zinc-950/80 text-zinc-400 border-zinc-700/80'
                    }`}
                  >
                    {tabNumber}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* PAINEL DE RESUMO GERAL DA CONTA */}
      {uiPrefs.showDashboard && (
        <section className="max-w-[1640px] w-full mx-auto px-3 sm:px-6 pt-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="rounded-xl border border-zinc-800/90 bg-[#111827]/95 hover:border-teal-500/45 px-3.5 py-3 transition-colors flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Semanais Globais
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setOnlyPendingWeekly((prev) => !prev);
                    setActiveTab('weekly');
                  }}
                  className="text-[11px] font-semibold px-2 py-0.5 rounded bg-teal-500/15 hover:bg-teal-500/25 text-teal-200 border border-teal-400/40 transition-colors"
                >
                  {onlyPendingWeekly ? 'Mostrar todos' : 'Ver pendentes'}
                </button>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-base sm:text-lg font-bold font-mono text-teal-300">
                  {accountSummary.weeklyCompletedChars}/{orderedCharacters.length} chars
                </span>
                <span className="text-xs font-mono text-zinc-300">
                  {accountSummary.totalWeeklyChecks}/{accountSummary.maxWeeklyChecks} ({accountSummary.weeklyPct}%)
                </span>
              </div>
              <div className="space-y-1">
                <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-teal-400 transition-all duration-300"
                    style={{ width: `${accountSummary.weeklyPct}%` }}
                  />
                </div>
                <p
                  title={`Critério ativo: ${accountSummary.criteriaLabels.join(', ')}`}
                  className="text-[10px] text-zinc-400 truncate"
                >
                  Meta: <strong className="text-teal-200">{accountSummary.criteriaLabels.join(' + ')}</strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('voidCalc')}
              className="text-left rounded-xl border border-zinc-800/90 bg-[#111827]/95 hover:border-amber-500/45 px-3.5 py-3 transition-colors flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Calculadora Void
                </span>
                <span className="text-[11px] font-mono text-zinc-400">
                  {accountSummary.totalVoidHalfFrags} metade
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-base sm:text-lg font-bold font-mono text-amber-300">
                  {accountSummary.totalVoidBoxes}{' '}
                  {accountSummary.totalVoidBoxes === 1 ? 'caixa' : 'caixas'}
                </span>
                <span className="text-xs font-mono text-zinc-300">
                  {accountSummary.voidReadyChars}{' '}
                  {accountSummary.voidReadyChars === 1 ? 'char' : 'chars'} ≥40
                </span>
              </div>
              <div className="text-[11px] text-zinc-400 truncate">
                {accountSummary.closestVoidBox ? (
                  <>
                    Próxima caixa: <strong className="text-amber-200">{accountSummary.closestVoidBox.charName}</strong>{' '}
                    ({accountSummary.closestVoidBox.typeLabel}) a{' '}
                    <span className="font-mono text-amber-300">{accountSummary.closestVoidBox.missing}</span> frags
                  </>
                ) : (
                  'Preencha fragmentos para ver meta de caixa'
                )}
              </div>
            </button>

            <div className="rounded-xl border border-zinc-800/90 bg-[#111827]/95 hover:border-indigo-500/45 px-3.5 py-3 transition-colors flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Void Set & Void Acc
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('voidSet')}
                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-200 border border-indigo-400/40 transition-colors"
                  >
                    Set
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('voidAcc')}
                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-purple-500/15 hover:bg-purple-500/25 text-purple-200 border border-purple-400/40 transition-colors"
                  >
                    Acc
                  </button>
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-base sm:text-lg font-bold font-mono text-indigo-200">
                  {accountSummary.completedVoidPiecesAll}/{accountSummary.totalVoidPiecesAll} peças
                </span>
                <span className="text-xs font-mono text-emerald-300">
                  ({accountSummary.voidGearPct}%)
                </span>
              </div>
              <div className="space-y-1">
                <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-400 transition-all duration-300"
                    style={{ width: `${accountSummary.voidGearPct}%` }}
                  />
                </div>
                <p className="text-[10px] text-zinc-400 truncate">
                  Set: <strong className="text-zinc-200">{accountSummary.completedVoidSetPieces}/{accountSummary.totalVoidSetPieces}</strong> ({accountSummary.fullVoidSetChars} full) • Acc:{' '}
                  <strong className="text-zinc-200">{accountSummary.completedVoidAccPieces}/{accountSummary.totalVoidAccPieces}</strong> ({accountSummary.fullVoidAccChars} full)
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800/90 bg-[#111827]/95 hover:border-amber-400/45 px-3.5 py-3 transition-colors flex flex-col justify-between gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Mains, Brincos & Endgame
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setOnlyFavorites((v) => !v)}
                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-400/40 transition-colors"
                  >
                    {onlyFavorites ? '★ Ativo' : '★ Mains'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('earrings')}
                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border border-sky-400/40 transition-colors"
                  >
                    Brincos
                  </button>
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-base sm:text-lg font-bold font-mono text-amber-200">
                  ★ {accountSummary.favoritesCount} mains
                </span>
                <span className="text-xs font-mono text-purple-200">
                  {accountSummary.endgameCount} chars 1000k+
                </span>
              </div>
              <div className="text-[10px] text-zinc-400 truncate">
                Núcleos: <strong className="font-mono text-indigo-200">{accountSummary.totalDimCores.toLocaleString('pt-BR')}</strong> • Caos:{' '}
                <strong className="font-mono text-amber-200">{accountSummary.totalChaosFrags.toLocaleString('pt-BR')}</strong> •{' '}
                <span className="text-emerald-300">{accountSummary.completeEarringChars}</span> full brincos
              </div>
            </div>
          </div>
        </section>
      )}

      {bannerMsg && (
        <div className="max-w-[1640px] w-full mx-auto px-3 sm:px-6 pt-3">
          <div className="flex items-center justify-between gap-3 bg-indigo-950/50 border border-indigo-500/35 text-indigo-100 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm">
            <span>{bannerMsg}</span>
            <div className="flex items-center gap-2 shrink-0">
              {undoSnapshot && (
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
        {filteredCharacters.length === 0 ? (
          <div className="rounded-xl border border-zinc-800 bg-[#111827] p-8 text-center text-sm text-zinc-400 space-y-2">
            <p>Nenhum personagem corresponde aos filtros selecionados.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setOnlyPendingWeekly(false);
                setOnlyFavorites(false);
                setPowerFilter('all');
                setSortCriteria('custom');
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600/25 text-indigo-200 border border-indigo-400/50 hover:bg-indigo-600/35"
            >
              Limpar todos os filtros
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'weekly' && renderWeeklyTab()}
            {activeTab === 'earrings' && renderEarringsTab()}
            {activeTab === 'voidSet' && renderVoidSetTab()}
            {activeTab === 'voidAcc' && renderVoidAccTab()}
            {activeTab === 'voidCalc' && renderVoidCalcTab()}
            {activeTab === 'runes' && renderRunesTab()}
            {activeTab === 'awakening' && renderAwakeningTab()}
            {activeTab === 'milestones' && renderMilestonesTab()}
            {activeTab === 'settings' && renderSettingsTab()}
          </>
        )}
      </main>

      <footer className="border-t border-zinc-800/80 bg-[#0d1320] py-3 px-4 text-center text-xs text-zinc-500">
        Arraste qualquer linha de personagem para reordenar • Atalhos: <span className="font-mono text-zinc-400">/</span> buscar,{' '}
        <span className="font-mono text-zinc-400">1-9</span> abas, <span className="font-mono text-zinc-400">Esc</span> limpar • Dados salvos automaticamente no navegador
      </footer>

      {showWeeklyResetConfirm && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowWeeklyResetConfirm(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#111827] text-zinc-100 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 bg-[#0d1320]">
              <h3 className="text-base font-bold text-amber-200">Confirmar Reset Semanal</h3>
              <button
                type="button"
                onClick={() => setShowWeeklyResetConfirm(false)}
                className="text-zinc-400 hover:text-white px-2 py-1 rounded-lg hover:bg-zinc-800 text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <div className="p-5 text-xs sm:text-sm text-zinc-300 space-y-2">
              <p>
                Isso vai desmarcar todas as missões semanais e masmorras épicas dos{' '}
                <strong>25 personagens</strong> agora.
              </p>
              <p className="text-zinc-400 text-xs">
                Se fizer por engano, você ainda poderá clicar em <strong>Desfazer</strong> no aviso após confirmar.
              </p>
            </div>
            <div className="px-5 py-3.5 border-t border-zinc-800 bg-[#0d1320] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowWeeklyResetConfirm(false)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleManualWeeklyReset}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950"
              >
                Confirmar Reset Semanal
              </button>
            </div>
          </div>
        </div>
      )}

      {showBulkClearConfirm && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowBulkClearConfirm(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#111827] text-zinc-100 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 bg-[#0d1320]">
              <h3 className="text-base font-bold text-amber-200">Confirmar Limpeza da Semana</h3>
              <button
                type="button"
                onClick={() => setShowBulkClearConfirm(false)}
                className="text-zinc-400 hover:text-white px-2 py-1 rounded-lg hover:bg-zinc-800 text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <div className="p-5 text-xs sm:text-sm text-zinc-300 space-y-2">
              <p>
                Isso vai desmarcar todas as missões semanais dos{' '}
                <strong>{filteredCharacters.length} personagem(ns)</strong> exibidos na lista atual.
              </p>
              <p className="text-zinc-400 text-xs">
                Se fizer por engano, você ainda poderá clicar em <strong>Desfazer</strong> no aviso após confirmar.
              </p>
            </div>
            <div className="px-5 py-3.5 border-t border-zinc-800 bg-[#0d1320] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBulkClearConfirm(false)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowBulkClearConfirm(false);
                  handleBulkClearDisplayedWeekly();
                }}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950"
              >
                Limpar Semana
              </button>
            </div>
          </div>
        </div>
      )}

      {showWipeConfirm && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowWipeConfirm(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#111827] text-zinc-100 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 bg-[#0d1320]">
              <h3 className="text-base font-bold text-rose-200">Confirmar Limpeza Total</h3>
              <button
                type="button"
                onClick={() => setShowWipeConfirm(false)}
                className="text-zinc-400 hover:text-white px-2 py-1 rounded-lg hover:bg-zinc-800 text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <div className="p-5 text-xs sm:text-sm text-zinc-300 space-y-2">
              <p>
                Tem certeza de que deseja apagar <strong>todo o progresso salvo localmente</strong> de todos os 25 personagens?
              </p>
              <p className="text-zinc-400 text-xs">
                Dica: se quiser guardar uma cópia antes, clique em <strong>Exportar JSON</strong> na aba Configuração.
              </p>
            </div>
            <div className="px-5 py-3.5 border-t border-zinc-800 bg-[#0d1320] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowWipeConfirm(false)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleWipeAllData}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white"
              >
                Sim, Limpar Tudo
              </button>
            </div>
          </div>
        </div>
      )}

      {showCloudTutorial && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowCloudTutorial(false)}
        >
          <div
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
                onClick={() => setShowCloudTutorial(false)}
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
                onClick={() => setShowCloudTutorial(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/50 transition-colors"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}