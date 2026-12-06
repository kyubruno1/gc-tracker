import { useEffect, useMemo, useRef, useState } from 'react';

/**
 * Grand Chase Character Progression Tracker
 * - Single-file React component with Tailwind CSS v4
 * - Automatic Wednesday 03:00 BRT (UTC-3) weekly reset
 * - Reliable localStorage persistence + JSON Export/Import + Optional Cloud Sync (JSONBin.io)
 * - Synchronized state across tabs (Marcos, Semanais, Calculadora Void, Void Set, Void Acc, Despertar, Brincos, Runas Raiva, Configuração)
 */

const STORAGE_KEY = 'gc_progression_tracker_v1';
const CLOUD_CONFIG_KEY = 'gc_progression_cloud_config_v1';
const JSONBIN_BASE_URL = 'https://api.jsonbin.io/v3/b';
const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const RESET_HOUR_UTC = 6; // Quarta-feira 03:00 BRT (UTC-3) === 06:00 UTC

// Caminhos dos arquivos de imagem na pasta public/
const TITLE_ICON_SRC = './brand/title.png';
const FAVICON_SRC = './brand/favicon.png';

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
  { id: '100k_200k', label: '100k-200k', dotColor: '#d9d9d9' },
  { id: '200k_300k', label: '200k-300k', dotColor: '#f4c7c3' },
  { id: '300k_400k', label: '300k-400k', dotColor: '#f4c7c3' },
  { id: '400k_500k', label: '400k-500k', dotColor: '#f4c7c3' },
  { id: '500k_550k', label: '500k-550k', dotColor: '#fce8b2' },
  { id: '550k_600k', label: '550k-600k', dotColor: '#fce8b2' },
  { id: '600k_650k', label: '600k-650k', dotColor: '#d9ead3' },
  { id: '650k_700k', label: '650k-700k', dotColor: '#93e697' },
  { id: '700k_750k', label: '700k-750k', dotColor: '#4be038' },
  { id: '750k_800k', label: '750k-800k', dotColor: '#9af241' },
  { id: '800k_850k', label: '800k-850k', dotColor: '#c9daf8' },
  { id: '850k_900k', label: '850k-900k', dotColor: '#6fa8dc' },
  { id: '900k_950k', label: '900k-950k', dotColor: '#5cb8ff' },
  { id: '950k_1000k', label: '950k-1000k', dotColor: '#259cff' },
  { id: '1000k_1100k', label: '1000k-1100k', dotColor: '#d9c5eb' },
  { id: '1100k_1200k', label: '1100k-1200k', dotColor: '#d9c5eb' },
  { id: '1200k_1300k', label: '1200k-1300k', dotColor: '#d9c5eb' },
  { id: '1300k_1400k', label: '1300k-1400k', dotColor: '#d9c5eb' },
  { id: '1400k_1500k', label: '1400k-1500k', dotColor: '#d9c5eb' },
  { id: '1500k_1600k', label: '1500k-1600k', dotColor: '#d9c5eb' },
  { id: '1600k_1700k', label: '1600k-1700k', dotColor: '#c9ade6' },
  { id: '1700k_1800k', label: '1700k-1800k', dotColor: '#c9ade6' },
  { id: '1800k_1900k', label: '1800k-1900k', dotColor: '#b996e0' },
  { id: '1900k_2000k', label: '1900k-2000k', dotColor: '#b996e0' },
  { id: '2000k_2100k', label: '2000k-2100k', dotColor: '#a87fd9' },
  { id: '2100k_plus', label: '2100k+', dotColor: '#9869d1' },
];

const LEGACY_POWER_RANGE_MAP = {
  under_1_2m: '1100k_1200k',
  '1_2m_to_1_5m': '1400k_1500k',
  over_1_5m: '1500k_1600k',
  '1200_1300k': '1200k_1300k',
};

const VOID_SET_PIECES = [
  { key: 'helm', label: 'Elmo' },
  { key: 'upper', label: 'Cota' },
  { key: 'lower', label: 'Calça' },
  { key: 'gloves', label: 'Luvas' },
  { key: 'shoes', label: 'Botas' },
  { key: 'cape', label: 'Capa' },
];

const VOID_ACC_PIECES = [
  { key: 'ring', label: 'Anel' },
  { key: 'necklace', label: 'Colar' },
  { key: 'anklet', label: 'Tornozeleira' },
  { key: 'mask', label: 'Máscara' },
  { key: 'circlet', label: 'Diadema' },
];

const WEEKLY_COLUMNS = [
  { key: 'furnace', label: 'Fornalha' },
  { key: 'altar', label: 'Altar' },
  { key: 'tower', label: 'Torre' },
  { key: 'voidArmor', label: 'Void Armadura' },
  { key: 'voidAcc', label: 'Void Acessório' },
  { key: 'abyssPath', label: 'Caminho Abissal' },
];

// Despertar 1: não há núcleo de 100 pontos; termina com 80 (Núcleo) e 100 (Skill)
const D1_COSTS = [20, 30, 40, 50, 40, 50, 60, 70, 60, 70, 80, 100];
const D2_COSTS = [50, 40, 50, 60, 70, 60, 70, 80, 100];

const D1_STEPS = D1_COSTS.map((cost, idx) => ({
  id: `d1_${idx}`,
  type: idx === 0 || idx === 3 || idx === 7 || idx === D1_COSTS.length - 1 ? 'Skill' : 'Nucleo',
  cost,
}));

const D2_STEPS = D2_COSTS.map((cost, idx) => ({
  id: `d2_${idx}`,
  type: idx % 2 === 0 ? 'Skill' : 'Nucleo',
  cost,
}));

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

function getLatestWednesdayResetMs(referenceMs) {
  const d = new Date(referenceMs);
  const utcDay = d.getUTCDay(); // 0 = Dom, 3 = Qua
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
      helm: false,
      upper: false,
      lower: false,
      gloves: false,
      shoes: false,
      cape: false,
    },
    voidAcc: {
      ring: false,
      necklace: false,
      anklet: false,
      mask: false,
      circlet: false,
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
    const voidAcc = { ...base.voidAcc, ...(saved.voidAcc || {}) };

    const runes = Array.isArray(saved.wrathRunes)
      ? [0, 1, 2, 3, 4].map((idx) => Boolean(saved.wrathRunes[idx]))
      : [...base.wrathRunes];

    const safeNum = (v) => {
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
    };

    characters[c.id] = {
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

function CheckBoxButton({ checked, onChange, disabled = false, title = '' }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      title={title}
      aria-pressed={checked}
      className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all select-none mx-auto ${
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

function CharacterAvatar({ char }) {
  const [imgError, setImgError] = useState(false);
  const initials = char.name.slice(0, 2).toUpperCase();
  const isLightBg = char.textHex === '#18181b';

  return (
    <div
      style={{
        backgroundColor: char.bgHex,
        color: char.textHex,
      }}
      className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 overflow-hidden border ${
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
            <circle cx="14" cy="14" r="10" fill="#94a3b8" fillOpacity="0.35" stroke="#cbd5e1" strokeWidth="2" />
          </svg>
        );
      case 1:
        return (
          <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow">
            <polygon points="14,4 25,23 3,23" fill="#94a3b8" fillOpacity="0.35" stroke="#cbd5e1" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        );
      case 2:
        return (
          <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow">
            <polygon points="14,3 25,14 14,25 3,14" fill="#94a3b8" fillOpacity="0.35" stroke="#cbd5e1" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        );
      case 3:
        return (
          <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow">
            <polygon points="14,3 24.5,10.6 20.5,23 7.5,23 3.5,10.6" fill="#94a3b8" fillOpacity="0.35" stroke="#cbd5e1" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow">
            <polygon points="14,3 23.5,8.5 23.5,19.5 14,25 4.5,19.5 4.5,8.5" fill="#94a3b8" fillOpacity="0.35" stroke="#cbd5e1" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        );
    }
  };

  return (
    <div className="flex flex-col items-center justify-center gap-0.5" title={`Runa ${index + 1}`}>
      {!imgError ? (
        <img
          src={`./runes/rune-${index + 1}.png`}
          alt={`Runa ${index + 1}`}
          onError={() => setImgError(true)}
          className="w-6 h-6 object-contain drop-shadow"
        />
      ) : (
        renderShapeFallback()
      )}
    </div>
  );
}

function CharacterBadge({ char, isDragging, isDragOver }) {
  const isLightBg = char.textHex === '#18181b';

  return (
    <div
      style={{
        backgroundColor: char.bgHex,
        color: char.textHex,
      }}
      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border select-none cursor-grab active:cursor-grabbing transition-all ${
        isLightBg ? 'border-black/15' : 'border-white/15'
      } ${isDragging ? 'opacity-60 scale-[0.99] ring-2 ring-indigo-400' : ''} ${
        isDragOver ? 'ring-2 ring-amber-300' : ''
      }`}
      title="Arraste para reordenar"
    >
      <span className={isLightBg ? 'text-zinc-900/60 text-xs leading-none' : 'text-white/75 text-xs leading-none'}>
        ⋮⋮
      </span>
      <CharacterAvatar char={char} />
      <span className="font-semibold text-xs sm:text-[13px] tracking-tight truncate">
        {char.name}
      </span>
    </div>
  );
}

function PowerSelect({ value, onChange }) {
  const resolvedValue = LEGACY_POWER_RANGE_MAP[value] || value;
  const selected = POWER_RANGES.find((pr) => pr.id === resolvedValue) || POWER_RANGES[0];

  return (
    <div className="inline-flex items-center gap-1.5 bg-zinc-950 border border-zinc-700/80 hover:border-zinc-500 rounded-lg px-2 py-1 focus-within:ring-2 focus-within:ring-indigo-500/60">
      <span
        className="w-3 h-3 rounded-full shrink-0 border border-black/30"
        style={{ backgroundColor: selected.dotColor }}
        aria-hidden="true"
      />
      <select
        value={selected.id}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-xs font-medium text-zinc-100 focus:outline-none cursor-pointer pr-0.5"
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
  const [cloudConfig, setCloudConfig] = useState(loadCloudConfig);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [showCloudTutorial, setShowCloudTutorial] = useState(false);
  const [showWipeConfirm, setShowWipeConfirm] = useState(false);
  const [titleImgError, setTitleImgError] = useState(false);
  const [activeTab, setActiveTab] = useState('weekly');
  const [searchQuery, setSearchQuery] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [bannerMsg, setBannerMsg] = useState(null);
  const [draggedCharId, setDraggedCharId] = useState(null);
  const [dragOverCharId, setDragOverCharId] = useState(null);
  const fileInputRef = useRef(null);
  const autoSyncTimerRef = useRef(null);
  const skipNextAutoSyncRef = useRef(true);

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

  // Atualiza título e ícone (favicon) na aba do navegador
  useEffect(() => {
    document.title = 'Grand Chase Tracker';

    let linkEl = document.querySelector('link[rel="icon"]');
    if (!linkEl) {
      linkEl = document.createElement('link');
      linkEl.rel = 'icon';
      document.head.appendChild(linkEl);
    }
    linkEl.href = FAVICON_SRC;
  }, []);

  // Relógio e verificação automática do reset semanal (Quarta-feira 03:00 BRT = 06:00 UTC)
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

  const pushToCloud = async (dataToSend, { silent = false } = {}) => {
    const trimmedKey = cloudConfig.apiKey.trim();
    const trimmedBinId = cloudConfig.binId.trim();

    if (!trimmedKey) {
      if (!silent) {
        setBannerMsg('Informe a X-Master-Key do JSONBin.io na aba Configuração antes de salvar na nuvem.');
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
          setBannerMsg(`Bin criado e progresso salvo na nuvem! Bin ID: ${createdId}`);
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
          setBannerMsg(`Progresso sincronizado na nuvem às ${stamp}.`);
        }
      }
    } catch (err) {
      if (!silent) {
        setBannerMsg('Falha ao salvar na nuvem: ' + err.message);
      }
    } finally {
      setCloudBusy(false);
    }
  };

  const pullFromCloud = async () => {
    const trimmedKey = cloudConfig.apiKey.trim();
    const trimmedBinId = cloudConfig.binId.trim();

    if (!trimmedKey || !trimmedBinId) {
      setBannerMsg('Preencha a X-Master-Key e o Bin ID para carregar os dados da nuvem.');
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
      setBannerMsg(`Dados carregados da nuvem e salvos no navegador às ${stamp}.`);
    } catch (err) {
      setBannerMsg('Falha ao carregar da nuvem: ' + err.message);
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

  const filteredCharacters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return orderedCharacters;
    return orderedCharacters.filter((c) => c.name.toLowerCase().includes(q));
  }, [orderedCharacters, searchQuery]);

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

  const setCharacterPowerRange = (charId, nextRange) => {
    updateCharacter(charId, (prev) => ({
      ...prev,
      powerRange: nextRange,
    }));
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
    setSaveData((prev) => ({
      ...prev,
      characterOrder: CHARACTERS.map((c) => c.id),
    }));
    setBannerMsg('Ordem dos personagens restaurada para a ordem original.');
  };

  const handleManualWeeklyReset = () => {
    const latestReset = getLatestWednesdayResetMs(Date.now());
    setSaveData((prev) => applyWeeklyResetToData(prev, Math.max(prev.lastWeeklyResetMs, latestReset)));
    setBannerMsg('Atividades semanais resetadas manualmente.');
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
      setBannerMsg('Backup JSON exportado com sucesso.');
    } catch (err) {
      setBannerMsg('Erro ao exportar JSON: ' + err.message);
    }
  };

  const handleImportJsonFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || ''));
        const sanitized = sanitizeImportedData(parsed);
        setSaveData(sanitized);
        setBannerMsg('Dados importados e validados com sucesso.');
      } catch (err) {
        setBannerMsg('Arquivo JSON inválido: ' + err.message);
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleWipeAllData = () => {
    const fresh = createInitialData();
    setSaveData(fresh);
    setShowWipeConfirm(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignora
    }
    setBannerMsg('Todos os dados locais foram apagados e reiniciados.');
  };

  const nextResetCountdown = formatCountdown(getNextWednesdayResetMs(nowMs) - nowMs);

  const renderWeeklyTab = () => (
    <div className="overflow-x-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
      <table className="w-full table-fixed border-collapse text-xs sm:text-sm">
        <thead>
          <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
            <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-10 w-[204px] border-r border-zinc-800/80">
              Personagem
            </th>
            {WEEKLY_COLUMNS.map((col) => {
              const allColChecked =
                filteredCharacters.length > 0 &&
                filteredCharacters.every((c) => Boolean(saveData.characters[c.id]?.weekly?.[col.key]));

              return (
                <th key={col.key} className="py-3 px-2 text-center w-[124px]">
                  <div className="flex flex-col items-center gap-1.5">
                    <span>{col.label}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setSaveData((prev) => {
                          const nextCharacters = { ...prev.characters };
                          for (const c of filteredCharacters) {
                            const cur = nextCharacters[c.id] || createEmptyCharacterState();
                            const nextVal = !allColChecked;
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
                      }}
                      title={
                        allColChecked
                          ? `Desmarcar ${col.label} de todos os personagens exibidos`
                          : `Marcar ${col.label} de todos os personagens exibidos`
                      }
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
            <th className="py-3 px-3 text-center w-[104px]">Progresso</th>
            <th className="py-3 px-2 text-center w-[92px]">Linha</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/60">
          {filteredCharacters.map((char) => {
            const st = saveData.characters[char.id];
            const w = st.weekly;
            const doneCount = WEEKLY_COLUMNS.filter((col) => w[col.key]).length;
            const allRowDone = doneCount === WEEKLY_COLUMNS.length;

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
              const nextVal = !allRowDone;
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
                <td className="py-2 px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70">
                  <CharacterBadge
                    char={char}
                    isDragging={draggedCharId === char.id}
                    isDragOver={dragOverCharId === char.id}
                  />
                </td>
                {WEEKLY_COLUMNS.map((col) => (
                  <td key={col.key} className="py-2 px-3 text-center">
                    <CheckBoxButton
                      checked={Boolean(w[col.key])}
                      onChange={(val) => toggleWeeklyAndEpic(col.key, val)}
                    />
                  </td>
                ))}
                <td className="py-2 px-3 text-center font-mono text-xs">
                  <span
                    className={`px-2.5 py-1 rounded-md border font-medium ${
                      allRowDone
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                        : 'bg-zinc-900 text-zinc-300 border-zinc-800'
                    }`}
                  >
                    {doneCount}/{WEEKLY_COLUMNS.length}
                  </span>
                </td>
                <td className="py-2 px-2 text-center">
                  <button
                    type="button"
                    onClick={toggleRow}
                    title={
                      allRowDone
                        ? `Desmarcar todas as semanais de ${char.name}`
                        : `Completar todas as semanais de ${char.name}`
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
  );

  const renderVoidSetTab = () => (
    <div className="overflow-x-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
      <table className="w-full border-collapse text-xs sm:text-sm">
        <thead>
          <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
            <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-10 w-[204px] border-r border-zinc-800/80">
              Personagem
            </th>
            {VOID_SET_PIECES.map((piece) => {
              const allColChecked =
                filteredCharacters.length > 0 &&
                filteredCharacters.every((c) => Boolean(saveData.characters[c.id]?.voidSet?.[piece.key]));

              return (
                <th key={piece.key} className="py-3 px-3 text-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <span>{piece.label}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setSaveData((prev) => {
                          const nextCharacters = { ...prev.characters };
                          for (const c of filteredCharacters) {
                            const cur = nextCharacters[c.id] || createEmptyCharacterState();
                            nextCharacters[c.id] = {
                              ...cur,
                              voidSet: {
                                ...cur.voidSet,
                                [piece.key]: !allColChecked,
                              },
                            };
                          }
                          return { ...prev, characters: nextCharacters };
                        });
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
            <th className="py-3 px-3 text-center">Peças</th>
            <th className="py-3 px-2 text-center w-[92px]">Linha</th>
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
                <td className="py-2 px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70">
                  <CharacterBadge
                    char={char}
                    isDragging={draggedCharId === char.id}
                    isDragOver={dragOverCharId === char.id}
                  />
                </td>
                {VOID_SET_PIECES.map((piece) => (
                  <td key={piece.key} className="py-2 px-3 text-center">
                    <CheckBoxButton
                      checked={Boolean(vs[piece.key])}
                      onChange={(val) =>
                        updateCharacter(char.id, (prev) => ({
                          ...prev,
                          voidSet: { ...prev.voidSet, [piece.key]: val },
                        }))
                      }
                    />
                  </td>
                ))}
                <td className="py-2 px-3 text-center font-mono text-xs">
                  <span
                    className={`px-2.5 py-1 rounded-md border font-medium ${
                      allRowDone
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                        : 'bg-zinc-900 text-zinc-300 border-zinc-800'
                    }`}
                  >
                    {count}/{VOID_SET_PIECES.length}
                  </span>
                </td>
                <td className="py-2 px-2 text-center">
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
    <div className="overflow-x-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
      <table className="w-full border-collapse text-xs sm:text-sm">
        <thead>
          <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
            <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-10 w-[204px] border-r border-zinc-800/80">
              Personagem
            </th>
            {VOID_ACC_PIECES.map((piece) => {
              const allColChecked =
                filteredCharacters.length > 0 &&
                filteredCharacters.every((c) => Boolean(saveData.characters[c.id]?.voidAcc?.[piece.key]));

              return (
                <th key={piece.key} className="py-3 px-3 text-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <span>{piece.label}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setSaveData((prev) => {
                          const nextCharacters = { ...prev.characters };
                          for (const c of filteredCharacters) {
                            const cur = nextCharacters[c.id] || createEmptyCharacterState();
                            nextCharacters[c.id] = {
                              ...cur,
                              voidAcc: {
                                ...cur.voidAcc,
                                [piece.key]: !allColChecked,
                              },
                            };
                          }
                          return { ...prev, characters: nextCharacters };
                        });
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
            <th className="py-3 px-3 text-center">Acessórios</th>
            <th className="py-3 px-2 text-center w-[92px]">Linha</th>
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
                <td className="py-2 px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70">
                  <CharacterBadge
                    char={char}
                    isDragging={draggedCharId === char.id}
                    isDragOver={dragOverCharId === char.id}
                  />
                </td>
                {VOID_ACC_PIECES.map((piece) => (
                  <td key={piece.key} className="py-2 px-3 text-center">
                    <CheckBoxButton
                      checked={Boolean(va[piece.key])}
                      onChange={(val) =>
                        updateCharacter(char.id, (prev) => ({
                          ...prev,
                          voidAcc: { ...prev.voidAcc, [piece.key]: val },
                        }))
                      }
                    />
                  </td>
                ))}
                <td className="py-2 px-3 text-center font-mono text-xs">
                  <span
                    className={`px-2.5 py-1 rounded-md border font-medium ${
                      allRowDone
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                        : 'bg-zinc-900 text-zinc-300 border-zinc-800'
                    }`}
                  >
                    {count}/{VOID_ACC_PIECES.length}
                  </span>
                </td>
                <td className="py-2 px-2 text-center">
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
    const ARMOR_FRAGS_PER_PIECE = 15;
    const ACC_FRAGS_PER_PIECE = 15;
    const BOX_COST = 40;

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#111827] border border-zinc-800/90 rounded-xl px-4 py-2.5 text-xs text-zinc-300">
          <span>
            <strong className="text-indigo-200">Cálculo automático:</strong> 2 pela metade ={' '}
            <strong className="text-emerald-300">1 inteiro</strong> (
            <span className="font-mono text-zinc-200">Total completo = Inteiros + ⌊Metade ÷ 2⌋</span>) •{' '}
            <strong className="text-amber-300">40 completos = 1 caixa</strong>.
          </span>
          <span className="text-zinc-400">
            Marcar <strong className="text-zinc-200">Fez essa semana?</strong> adiciona{' '}
            <strong className="text-emerald-300">+1</strong> inteiro e sincroniza com{' '}
            <strong className="text-teal-200">Semanais</strong>.
          </span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {/* BLOCO 1: VOID ARMADURAS */}
          <div className="overflow-x-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
            <div className="bg-[#0a0f1a] border-b border-zinc-800 py-2.5 px-3 text-center text-xs sm:text-sm font-bold uppercase tracking-wider text-indigo-200">
              Void Armaduras
            </div>
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3 text-left sticky left-0 bg-[#0d1320] z-10 w-[180px] border-r border-zinc-800/80">
                    Personagem
                  </th>
                  <th className="py-2.5 px-2 text-center">Fragmentos inteiros</th>
                  <th className="py-2.5 px-2 text-center">Pela metade</th>
                  <th className="py-2.5 px-2 text-center">Total completo</th>
                  <th className="py-2.5 px-2 text-center">Fez essa semana?</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filteredCharacters.map((char) => {
                  const st = saveData.characters[char.id];
                  const vc = st.voidCalc || {};
                  const vs = st.voidSet || {};

                  const armorFull = vc.armorFull ?? 0;
                  const armorHalf = vc.armorHalf ?? 0;
                  const totalComplete = armorFull + Math.floor(armorHalf / 2);
                  const boxesCount = Math.floor(totalComplete / BOX_COST);
                  const isAtLeast40 = totalComplete >= BOX_COST;
                  const remainingPieces = Math.max(
                    0,
                    VOID_SET_PIECES.length - VOID_SET_PIECES.filter((p) => vs[p.key]).length
                  );
                  const targetFrags = remainingPieces * ARMOR_FRAGS_PER_PIECE;
                  const readyForSet = targetFrags === 0 || totalComplete >= targetFrags;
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
                      <td className="py-1.5 px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70">
                        <CharacterBadge
                          char={char}
                          isDragging={draggedCharId === char.id}
                          isDragOver={dragOverCharId === char.id}
                        />
                      </td>
                      <td className="py-1.5 px-2 text-center">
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
                      <td className="py-1.5 px-2 text-center">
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
                      <td className="py-1.5 px-2 text-center font-mono text-xs">
                        <span
                          title={
                            targetFrags > 0
                              ? `Meta para peças restantes: ${targetFrags} • 40 completos = 1 caixa`
                              : 'Todas as 6 peças marcadas no Void Set • 40 completos = 1 caixa'
                          }
                          className={`inline-block px-2.5 py-1 rounded-md border font-semibold ${
                            isAtLeast40
                              ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 ring-1 ring-amber-400/30'
                              : readyForSet && totalComplete > 0
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                              : 'bg-zinc-900 text-zinc-200 border-zinc-800'
                          }`}
                        >
                          {boxesCount > 0
                            ? `${totalComplete} (${boxesCount} ${boxesCount === 1 ? 'caixa' : 'caixas'})`
                            : totalComplete}
                        </span>
                      </td>
                      <td className="py-1.5 px-2 text-center">
                        <CheckBoxButton
                          checked={doneWeekly}
                          onChange={(val) =>
                            updateCharacter(char.id, (prev) => {
                              const prevFull = prev.voidCalc?.armorFull ?? 0;
                              const nextFull = val ? prevFull + 1 : Math.max(0, prevFull - 1);
                              return {
                                ...prev,
                                weekly: { ...prev.weekly, voidArmor: val },
                                voidCalc: { ...prev.voidCalc, armorFull: nextFull },
                              };
                            })
                          }
                          title="Sincronizado com Semanais (Void Armadura)"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* BLOCO 2: VOID ACESSÓRIOS */}
          <div className="overflow-x-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
            <div className="bg-[#0a0f1a] border-b border-zinc-800 py-2.5 px-3 text-center text-xs sm:text-sm font-bold uppercase tracking-wider text-purple-200">
              Void Acessórios
            </div>
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3 text-left sticky left-0 bg-[#0d1320] z-10 w-[180px] border-r border-zinc-800/80">
                    Personagem
                  </th>
                  <th className="py-2.5 px-2 text-center">Fragmentos inteiros</th>
                  <th className="py-2.5 px-2 text-center">Pela metade</th>
                  <th className="py-2.5 px-2 text-center">Total completo</th>
                  <th className="py-2.5 px-2 text-center">Fez essa semana?</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filteredCharacters.map((char) => {
                  const st = saveData.characters[char.id];
                  const vc = st.voidCalc || {};
                  const va = st.voidAcc || {};

                  const accFull = vc.accFull ?? 0;
                  const accHalf = vc.accHalf ?? 0;
                  const totalComplete = accFull + Math.floor(accHalf / 2);
                  const boxesCount = Math.floor(totalComplete / BOX_COST);
                  const isAtLeast40 = totalComplete >= BOX_COST;
                  const remainingPieces = Math.max(
                    0,
                    VOID_ACC_PIECES.length - VOID_ACC_PIECES.filter((p) => va[p.key]).length
                  );
                  const targetFrags = remainingPieces * ACC_FRAGS_PER_PIECE;
                  const readyForAcc = targetFrags === 0 || totalComplete >= targetFrags;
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
                      <td className="py-1.5 px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70">
                        <CharacterBadge
                          char={char}
                          isDragging={draggedCharId === char.id}
                          isDragOver={dragOverCharId === char.id}
                        />
                      </td>
                      <td className="py-1.5 px-2 text-center">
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
                      <td className="py-1.5 px-2 text-center">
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
                      <td className="py-1.5 px-2 text-center font-mono text-xs">
                        <span
                          title={
                            targetFrags > 0
                              ? `Meta para acessórios restantes: ${targetFrags} • 40 completos = 1 caixa`
                              : 'Todos os 5 acessórios marcados no Void Acc • 40 completos = 1 caixa'
                          }
                          className={`inline-block px-2.5 py-1 rounded-md border font-semibold ${
                            isAtLeast40
                              ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 ring-1 ring-amber-400/30'
                              : readyForAcc && totalComplete > 0
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                              : 'bg-zinc-900 text-zinc-200 border-zinc-800'
                          }`}
                        >
                          {boxesCount > 0
                            ? `${totalComplete} (${boxesCount} ${boxesCount === 1 ? 'caixa' : 'caixas'})`
                            : totalComplete}
                        </span>
                      </td>
                      <td className="py-1.5 px-2 text-center">
                        <CheckBoxButton
                          checked={doneWeekly}
                          onChange={(val) =>
                            updateCharacter(char.id, (prev) => {
                              const prevFull = prev.voidCalc?.accFull ?? 0;
                              const nextFull = val ? prevFull + 1 : Math.max(0, prevFull - 1);
                              return {
                                ...prev,
                                weekly: { ...prev.weekly, voidAcc: val },
                                voidCalc: { ...prev.voidCalc, accFull: nextFull },
                              };
                            })
                          }
                          title="Sincronizado com Semanais (Void Acessório)"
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

  const renderAwakeningTrackSection = ({ title, accentClass, steps, checksKey, milestoneSyncKey }) => (
    <div className="overflow-x-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
      <div
        className={`bg-[#0a0f1a] border-b border-zinc-800 py-2.5 px-4 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold uppercase tracking-wider ${accentClass}`}
      >
        <span>{title}</span>
        <span className="text-[11px] font-mono font-normal normal-case text-zinc-400">
          {steps.length} etapas • Total: {steps.reduce((acc, s) => acc + s.cost, 0)} pts •{' '}
          <span className="text-amber-300 font-semibold">Colunas Skill destacadas em âmbar</span>
        </span>
      </div>

      <table className="w-full border-collapse text-xs sm:text-sm">
        <thead>
          <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
            <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-10 w-[204px] border-r border-zinc-800/80">
              Personagem
            </th>
            {steps.map((step, idx) => {
              const isSkill = step.type === 'Skill';
              const allColChecked =
                filteredCharacters.length > 0 &&
                filteredCharacters.every(
                  (c) => Boolean(saveData.characters[c.id]?.awakening?.[checksKey]?.[idx])
                );

              return (
                <th
                  key={step.id}
                  className={`py-2.5 px-2 text-center min-w-[74px] border-x ${
                    isSkill
                      ? 'bg-amber-500/15 border-amber-400/30 text-amber-200'
                      : 'border-zinc-800/40 text-zinc-300'
                  }`}
                >
                  <div className="flex flex-col items-center gap-1.5">
                    <span
                      className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${
                        isSkill
                          ? 'bg-amber-400/20 text-amber-200 border border-amber-300/40'
                          : 'text-sky-300'
                      }`}
                    >
                      {step.type}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSaveData((prev) => {
                          const nextCharacters = { ...prev.characters };
                          for (const c of filteredCharacters) {
                            const cur = nextCharacters[c.id] || createEmptyCharacterState();
                            const prevChecks = Array.isArray(cur.awakening?.[checksKey])
                              ? [...cur.awakening[checksKey]]
                              : steps.map(() => false);
                            prevChecks[idx] = !allColChecked;
                            const allStepsDone = prevChecks.every(Boolean);
                            nextCharacters[c.id] = {
                              ...cur,
                              awakening: {
                                ...cur.awakening,
                                [checksKey]: prevChecks,
                              },
                              milestones: {
                                ...cur.milestones,
                                [milestoneSyncKey]: allStepsDone,
                              },
                            };
                          }
                          return { ...prev, characters: nextCharacters };
                        });
                      }}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold normal-case tracking-normal border transition-colors ${
                        allColChecked
                          ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                          : isSkill
                          ? 'bg-amber-950/70 text-amber-100 border-amber-400/45 hover:bg-amber-900/80 hover:text-white'
                          : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-indigo-600/25 hover:border-indigo-500/50 hover:text-white'
                      }`}
                    >
                      {allColChecked ? 'Limpar' : 'Todos'}
                    </button>
                  </div>
                </th>
              );
            })}
            <th className="py-3 px-2.5 text-center min-w-[82px]">Etapas</th>
            <th className="py-3 px-2.5 text-center min-w-[100px]">Semanas</th>
            <th className="py-3 px-2 text-center w-[92px]">Linha</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/60">
          {filteredCharacters.map((char) => {
            const st = saveData.characters[char.id];
            const checks = Array.isArray(st.awakening?.[checksKey])
              ? st.awakening[checksKey]
              : steps.map(() => false);

            const doneCount = checks.filter(Boolean).length;
            const allRowDone = doneCount === steps.length;
            const weeksLeft = calculateAwakeningWeeksRemaining(steps, checks);

            const toggleSingleStep = (stepIdx, nextVal) => {
              updateCharacter(char.id, (prev) => {
                const prevChecks = Array.isArray(prev.awakening?.[checksKey])
                  ? [...prev.awakening[checksKey]]
                  : steps.map(() => false);
                prevChecks[stepIdx] = nextVal;
                const allDoneNow = prevChecks.every(Boolean);
                return {
                  ...prev,
                  awakening: {
                    ...prev.awakening,
                    [checksKey]: prevChecks,
                  },
                  milestones: {
                    ...prev.milestones,
                    [milestoneSyncKey]: allDoneNow,
                  },
                };
              });
            };

            const toggleFullRow = () => {
              const nextVal = !allRowDone;
              updateCharacter(char.id, (prev) => ({
                ...prev,
                awakening: {
                  ...prev.awakening,
                  [checksKey]: steps.map(() => nextVal),
                },
                milestones: {
                  ...prev.milestones,
                  [milestoneSyncKey]: nextVal,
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
                } ${
                  dragOverCharId === char.id && draggedCharId !== char.id
                    ? 'border-t-2 border-t-indigo-400'
                    : ''
                }`}
              >
                <td className="py-1.5 px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70">
                  <CharacterBadge
                    char={char}
                    isDragging={draggedCharId === char.id}
                    isDragOver={dragOverCharId === char.id}
                  />
                </td>
                {steps.map((step, idx) => {
                  const isChecked = Boolean(checks[idx]);
                  const isSkill = step.type === 'Skill';
                  return (
                    <td
                      key={step.id}
                      className={`py-1.5 px-2 text-center transition-colors border-x ${
                        isSkill
                          ? isChecked
                            ? 'bg-amber-500/20 border-amber-400/25'
                            : 'bg-amber-500/[0.08] border-amber-400/20'
                          : isChecked
                          ? 'bg-emerald-500/10 border-zinc-800/40'
                          : 'border-zinc-800/40'
                      }`}
                    >
                      <CheckBoxButton
                        checked={isChecked}
                        onChange={(val) => toggleSingleStep(idx, val)}
                        title={`${step.type} (${step.cost} pts)`}
                      />
                    </td>
                  );
                })}
                <td className="py-1.5 px-2.5 text-center font-mono text-xs">
                  <span
                    className={`px-2 py-1 rounded-md border font-medium ${
                      allRowDone
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                        : 'bg-zinc-900 text-zinc-300 border-zinc-800'
                    }`}
                  >
                    {doneCount}/{steps.length}
                  </span>
                </td>
                <td className="py-1.5 px-2.5 text-center font-mono text-xs">
                  {weeksLeft === 0 ? (
                    <span className="px-2 py-1 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-400/50 font-semibold">
                      Concluído
                    </span>
                  ) : (
                    <span className="px-2 py-1 rounded-md bg-amber-500/15 text-amber-200 border border-amber-400/35 font-semibold">
                      {weeksLeft} {weeksLeft === 1 ? 'sem.' : 'sems.'}
                    </span>
                  )}
                </td>
                <td className="py-1.5 px-2 text-center">
                  <button
                    type="button"
                    onClick={toggleFullRow}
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
        <tfoot>
          <tr className="bg-[#0a0f1a] border-t-2 border-zinc-700/80 font-mono text-xs">
            <td className="py-2.5 px-3 sticky left-0 bg-[#0a0f1a] z-10 border-r border-zinc-800 text-zinc-300 font-sans font-semibold">
              Custo da Etapa (pts)
            </td>
            {steps.map((step) => {
              const isSkill = step.type === 'Skill';
              return (
                <td
                  key={`cost_${step.id}`}
                  className={`py-2.5 px-2 text-center border-x ${
                    isSkill ? 'bg-amber-500/15 border-amber-400/25' : 'border-zinc-800/40'
                  }`}
                >
                  <span
                    className={`inline-block px-2 py-0.5 rounded border font-bold ${
                      isSkill
                        ? 'bg-amber-500/25 text-amber-100 border-amber-300/60'
                        : step.cost >= 100
                        ? 'bg-sky-500/20 text-sky-200 border-sky-400/45'
                        : 'bg-zinc-900 text-zinc-200 border-zinc-800'
                    }`}
                  >
                    {step.cost}
                  </span>
                </td>
              );
            })}
            <td className="py-2.5 px-2.5 text-center text-zinc-300 font-bold">
              {steps.reduce((acc, s) => acc + s.cost, 0)}
            </td>
            <td colSpan={2} className="py-2.5 px-2.5 text-center text-zinc-400 font-sans text-[11px]">
              {title}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );

  const renderAwakeningTab = () => {
    const d1TotalCost = D1_STEPS.reduce((acc, s) => acc + s.cost, 0);
    const d2TotalCost = D2_STEPS.reduce((acc, s) => acc + s.cost, 0);

    const toggleColumnForTrack = (checksKey, steps, milestoneSyncKey, idx, nextVal) => {
      setSaveData((prev) => {
        const nextCharacters = { ...prev.characters };
        for (const c of filteredCharacters) {
          const cur = nextCharacters[c.id] || createEmptyCharacterState();
          const prevChecks = Array.isArray(cur.awakening?.[checksKey])
            ? [...cur.awakening[checksKey]]
            : steps.map(() => false);
          prevChecks[idx] = nextVal;
          const allStepsDone = prevChecks.every(Boolean);
          nextCharacters[c.id] = {
            ...cur,
            awakening: {
              ...cur.awakening,
              [checksKey]: prevChecks,
            },
            milestones: {
              ...cur.milestones,
              [milestoneSyncKey]: allStepsDone,
            },
          };
        }
        return { ...prev, characters: nextCharacters };
      });
    };

    const renderStepHeaderCell = (step, idx, checksKey, steps, milestoneSyncKey, groupDivider = false) => {
      const isSkill = step.type === 'Skill';
      const allColChecked =
        filteredCharacters.length > 0 &&
        filteredCharacters.every(
          (c) => Boolean(saveData.characters[c.id]?.awakening?.[checksKey]?.[idx])
        );

      return (
        <th
          key={step.id}
          className={`py-2 px-1.5 text-center min-w-[68px] border-x ${
            groupDivider ? 'border-l-2 border-l-purple-400/70' : ''
          } ${
            isSkill
              ? 'bg-amber-500/15 border-amber-400/30 text-amber-200'
              : 'border-zinc-800/40 text-zinc-300'
          }`}
        >
          <div className="flex flex-col items-center gap-1">
            <span
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded leading-tight ${
                isSkill
                  ? 'bg-amber-400/20 text-amber-200 border border-amber-300/40'
                  : 'text-sky-300'
              }`}
            >
              {step.type}
            </span>
            <span className="text-[10px] font-mono text-zinc-400 normal-case leading-none">
              {step.cost}
            </span>
            <button
              type="button"
              onClick={() =>
                toggleColumnForTrack(checksKey, steps, milestoneSyncKey, idx, !allColChecked)
              }
              className={`px-1.5 py-0.5 rounded text-[10px] font-semibold normal-case tracking-normal border transition-colors ${
                allColChecked
                  ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                  : isSkill
                  ? 'bg-amber-950/70 text-amber-100 border-amber-400/45 hover:bg-amber-900/80 hover:text-white'
                  : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-indigo-600/25 hover:border-indigo-500/50 hover:text-white'
              }`}
            >
              {allColChecked ? 'Limpar' : 'Todos'}
            </button>
          </div>
        </th>
      );
    };

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#111827] border border-zinc-800/90 rounded-xl px-4 py-2.5 text-xs text-zinc-300">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              Ganho semanal: <strong className="text-emerald-300">100 pts</strong>
            </span>
            <span className="text-zinc-600">•</span>
            <span>
              Limite acumulado: <strong className="text-amber-300">200 pts</strong>
            </span>
            <span className="text-zinc-600">•</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-amber-500/35 border border-amber-300/70 inline-block" />
              <strong className="text-amber-200">Coluna Skill</strong>
            </span>
          </div>
          <span className="text-zinc-400">
            Concluir todas as etapas de D1 ou D2 marca automaticamente em <strong className="text-zinc-200">Marcos</strong>.
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
          <table className="w-full border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#0a0f1a] border-b border-zinc-800 text-xs font-bold uppercase tracking-wider">
                <th
                  rowSpan={2}
                  className="py-3 px-3 text-left sticky left-0 bg-[#0a0f1a] z-10 w-[204px] border-r border-zinc-800 text-zinc-200"
                >
                  Personagem
                </th>
                <th
                  colSpan={D1_STEPS.length}
                  className="py-2 px-3 text-center text-indigo-200 border-r-2 border-r-purple-400/70 bg-indigo-950/25"
                >
                  Despertar 1 (D1) • {D1_STEPS.length} etapas ({d1TotalCost} pts)
                </th>
                <th
                  colSpan={D2_STEPS.length}
                  className="py-2 px-3 text-center text-purple-200 border-r border-zinc-800 bg-purple-950/25"
                >
                  Despertar 2 (D2) • {D2_STEPS.length} etapas ({d2TotalCost} pts)
                </th>
                <th
                  rowSpan={2}
                  className="py-3 px-2.5 text-center min-w-[110px] border-r border-zinc-800 text-zinc-200"
                >
                  Progresso D1 / D2
                </th>
                <th
                  rowSpan={2}
                  className="py-3 px-2.5 text-center min-w-[115px] border-r border-zinc-800 text-zinc-200"
                >
                  Semanas D1 / D2
                </th>
                <th
                  rowSpan={2}
                  className="py-3 px-2 text-center w-[124px] text-zinc-200"
                >
                  Linha
                </th>
              </tr>
              <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
                {D1_STEPS.map((step, idx) =>
                  renderStepHeaderCell(step, idx, 'd1Checks', D1_STEPS, 'despertar1', false)
                )}
                {D2_STEPS.map((step, idx) =>
                  renderStepHeaderCell(step, idx, 'd2Checks', D2_STEPS, 'despertar2', idx === 0)
                )}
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

                const d1DoneCount = d1Checks.filter(Boolean).length;
                const d2DoneCount = d2Checks.filter(Boolean).length;
                const d1AllDone = d1DoneCount === D1_STEPS.length;
                const d2AllDone = d2DoneCount === D2_STEPS.length;

                const d1WeeksLeft = calculateAwakeningWeeksRemaining(D1_STEPS, d1Checks);
                const d2WeeksLeft = calculateAwakeningWeeksRemaining(D2_STEPS, d2Checks);

                const toggleSingleStep = (checksKey, steps, milestoneSyncKey, stepIdx, nextVal) => {
                  updateCharacter(char.id, (prev) => {
                    const prevChecks = Array.isArray(prev.awakening?.[checksKey])
                      ? [...prev.awakening[checksKey]]
                      : steps.map(() => false);
                    prevChecks[stepIdx] = nextVal;
                    const allDoneNow = prevChecks.every(Boolean);
                    return {
                      ...prev,
                      awakening: {
                        ...prev.awakening,
                        [checksKey]: prevChecks,
                      },
                      milestones: {
                        ...prev.milestones,
                        [milestoneSyncKey]: allDoneNow,
                      },
                    };
                  });
                };

                const toggleFullTrack = (checksKey, steps, milestoneSyncKey, allCurrentlyDone) => {
                  const nextVal = !allCurrentlyDone;
                  updateCharacter(char.id, (prev) => ({
                    ...prev,
                    awakening: {
                      ...prev.awakening,
                      [checksKey]: steps.map(() => nextVal),
                    },
                    milestones: {
                      ...prev.milestones,
                      [milestoneSyncKey]: nextVal,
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
                    } ${
                      dragOverCharId === char.id && draggedCharId !== char.id
                        ? 'border-t-2 border-t-indigo-400'
                        : ''
                    }`}
                  >
                    <td className="py-1.5 px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70">
                      <CharacterBadge
                        char={char}
                        isDragging={draggedCharId === char.id}
                        isDragOver={dragOverCharId === char.id}
                      />
                    </td>

                    {D1_STEPS.map((step, idx) => {
                      const isChecked = Boolean(d1Checks[idx]);
                      const isSkill = step.type === 'Skill';
                      return (
                        <td
                          key={step.id}
                          className={`py-1.5 px-1.5 text-center transition-colors border-x ${
                            isSkill
                              ? isChecked
                                ? 'bg-amber-500/20 border-amber-400/25'
                                : 'bg-amber-500/[0.08] border-amber-400/20'
                              : isChecked
                              ? 'bg-emerald-500/10 border-zinc-800/40'
                              : 'border-zinc-800/40'
                          }`}
                        >
                          <CheckBoxButton
                            checked={isChecked}
                            onChange={(val) =>
                              toggleSingleStep('d1Checks', D1_STEPS, 'despertar1', idx, val)
                            }
                            title={`D1 • ${step.type} (${step.cost} pts)`}
                          />
                        </td>
                      );
                    })}

                    {D2_STEPS.map((step, idx) => {
                      const isChecked = Boolean(d2Checks[idx]);
                      const isSkill = step.type === 'Skill';
                      return (
                        <td
                          key={step.id}
                          className={`py-1.5 px-1.5 text-center transition-colors border-x ${
                            idx === 0 ? 'border-l-2 border-l-purple-400/70' : ''
                          } ${
                            isSkill
                              ? isChecked
                                ? 'bg-amber-500/20 border-amber-400/25'
                                : 'bg-amber-500/[0.08] border-amber-400/20'
                              : isChecked
                              ? 'bg-emerald-500/10 border-zinc-800/40'
                              : 'border-zinc-800/40'
                          }`}
                        >
                          <CheckBoxButton
                            checked={isChecked}
                            onChange={(val) =>
                              toggleSingleStep('d2Checks', D2_STEPS, 'despertar2', idx, val)
                            }
                            title={`D2 • ${step.type} (${step.cost} pts)`}
                          />
                        </td>
                      );
                    })}

                    <td className="py-1.5 px-2 text-center font-mono text-xs border-r border-zinc-800/60">
                      <div className="flex items-center justify-center gap-1">
                        <span
                          title="Despertar 1"
                          className={`px-1.5 py-0.5 rounded border text-[11px] font-medium ${
                            d1AllDone
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                              : 'bg-zinc-900 text-indigo-200 border-zinc-800'
                          }`}
                        >
                          {d1DoneCount}/{D1_STEPS.length}
                        </span>
                        <span className="text-zinc-600">/</span>
                        <span
                          title="Despertar 2"
                          className={`px-1.5 py-0.5 rounded border text-[11px] font-medium ${
                            d2AllDone
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                              : 'bg-zinc-900 text-purple-200 border-zinc-800'
                          }`}
                        >
                          {d2DoneCount}/{D2_STEPS.length}
                        </span>
                      </div>
                    </td>

                    <td className="py-1.5 px-2 text-center font-mono text-xs border-r border-zinc-800/60">
                      <div className="flex items-center justify-center gap-1">
                        <span
                          title="Semanas restantes D1"
                          className={`px-1.5 py-0.5 rounded border text-[11px] font-semibold ${
                            d1WeeksLeft === 0
                              ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
                              : 'bg-amber-500/15 text-amber-200 border-amber-400/35'
                          }`}
                        >
                          {d1WeeksLeft === 0 ? 'OK' : `${d1WeeksLeft}s`}
                        </span>
                        <span className="text-zinc-600">/</span>
                        <span
                          title="Semanas restantes D2"
                          className={`px-1.5 py-0.5 rounded border text-[11px] font-semibold ${
                            d2WeeksLeft === 0
                              ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
                              : 'bg-amber-500/15 text-amber-200 border-amber-400/35'
                          }`}
                        >
                          {d2WeeksLeft === 0 ? 'OK' : `${d2WeeksLeft}s`}
                        </span>
                      </div>
                    </td>

                    <td className="py-1.5 px-2 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            toggleFullTrack('d1Checks', D1_STEPS, 'despertar1', d1AllDone)
                          }
                          title={
                            d1AllDone
                              ? `Limpar Despertar 1 de ${char.name}`
                              : `Marcar Despertar 1 completo de ${char.name}`
                          }
                          className={`px-1.5 py-1 rounded-md text-[10px] font-semibold border transition-colors ${
                            d1AllDone
                              ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                              : 'bg-zinc-900 text-indigo-200 border-zinc-700 hover:bg-indigo-600/25 hover:border-indigo-500/50'
                          }`}
                        >
                          {d1AllDone ? 'Limpar D1' : 'Full D1'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            toggleFullTrack('d2Checks', D2_STEPS, 'despertar2', d2AllDone)
                          }
                          title={
                            d2AllDone
                              ? `Limpar Despertar 2 de ${char.name}`
                              : `Marcar Despertar 2 completo de ${char.name}`
                          }
                          className={`px-1.5 py-1 rounded-md text-[10px] font-semibold border transition-colors ${
                            d2AllDone
                              ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                              : 'bg-zinc-900 text-purple-200 border-zinc-700 hover:bg-purple-600/25 hover:border-purple-500/50'
                          }`}
                        >
                          {d2AllDone ? 'Limpar D2' : 'Full D2'}
                        </button>
                      </div>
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
            Os checks de <strong className="text-zinc-200">Marcos</strong> ficam sincronizados aqui e abatem o custo automaticamente.
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
          <table className="w-full border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
                <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-10 w-[204px] border-r border-zinc-800/80">
                  Personagem
                </th>
                <th className="py-3 px-3 text-center">Núcleos Dim.</th>
                <th className="py-3 px-3 text-center">Frag. Caos</th>
                {milestoneChecks.map((mc) => (
                  <th key={mc.key} className="py-3 px-2.5 text-center">
                    {mc.label}
                  </th>
                ))}
                <th className="py-3 px-3 text-center">Falta Lendários</th>
                <th className="py-3 px-3 text-center">Falta Caos</th>
                <th className="py-3 px-3 text-center">Status Geral</th>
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
                    <td className="py-2 px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70">
                      <CharacterBadge
                        char={char}
                        isDragging={draggedCharId === char.id}
                        isDragOver={dragOverCharId === char.id}
                      />
                    </td>
                    <td className="py-2 px-2.5 text-center border-r border-zinc-800/60">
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
                        className="w-24 bg-zinc-950 border border-zinc-700/80 rounded-lg px-2.5 py-1 text-center font-mono text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                      />
                    </td>
                    <td className="py-2 px-2.5 text-center border-r border-zinc-800/60">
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
                        className="w-24 bg-zinc-950 border border-zinc-700/80 rounded-lg px-2.5 py-1 text-center font-mono text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/60"
                      />
                    </td>
                    {milestoneChecks.map((mc) => (
                      <td key={mc.key} className="py-2 px-2 text-center border-r border-zinc-800/60">
                        <CheckBoxButton
                          checked={Boolean(ms[mc.key])}
                          onChange={(val) => toggleMilestoneSync(char.id, mc.key, val)}
                          title={`Sincronizado com Marcos: ${mc.label}`}
                        />
                      </td>
                    ))}
                    <td className="py-2 px-2.5 text-center font-mono text-xs border-r border-zinc-800/60">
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
                    <td className="py-2 px-2.5 text-center font-mono text-xs border-r border-zinc-800/60">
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
                    <td className="py-2 px-2.5 text-center font-mono text-xs">
                      {allDone ? (
                        <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-400/50 font-semibold">
                          Pronto!
                        </span>
                      ) : (
                        <span className="text-zinc-300">
                          Falta <strong className="text-indigo-300">{missingCores}</strong> Núc. •{' '}
                          <strong className="text-amber-300">{missingChaos}</strong> Frag.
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

  const renderRunesTab = () => (
    <div className="overflow-x-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
      <table className="w-full border-collapse text-xs sm:text-sm">
        <thead>
          <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
            <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-10 w-[204px] border-r border-zinc-800/80">
              Personagem
            </th>
            {[0, 1, 2, 3, 4].map((idx) => (
              <th key={idx} className="py-3 px-3 text-center">
                <RuneHeaderIcon index={idx} />
              </th>
            ))}
            <th className="py-3 px-3 text-center">Runas</th>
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
                <td className="py-2 px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70">
                  <CharacterBadge
                    char={char}
                    isDragging={draggedCharId === char.id}
                    isDragOver={dragOverCharId === char.id}
                  />
                </td>
                {[0, 1, 2, 3, 4].map((idx) => (
                  <td key={idx} className="py-2 px-3 text-center">
                    <CheckBoxButton
                      checked={Boolean(runes[idx])}
                      onChange={(val) =>
                        updateCharacter(char.id, (prev) => {
                          const nextRunes = [...(prev.wrathRunes || [false, false, false, false, false])];
                          nextRunes[idx] = val;
                          return { ...prev, wrathRunes: nextRunes };
                        })
                      }
                    />
                  </td>
                ))}
                <td className="py-2 px-3 text-center font-mono text-xs">
                  <span
                    className={`px-2.5 py-1 rounded-md border font-medium ${
                      count === 5
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                        : 'bg-zinc-900 text-zinc-300 border-zinc-800'
                    }`}
                  >
                    {count}/5
                  </span>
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
      <div className="overflow-x-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
        <table className="w-full border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
              <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-10 w-[204px] border-r border-zinc-800/80">
                Personagem
              </th>
              <th className="py-3 px-3 text-center">Poder</th>
              {milestoneCols.map((m) => {
                const allColChecked =
                  filteredCharacters.length > 0 &&
                  filteredCharacters.every((c) => Boolean(saveData.characters[c.id]?.milestones?.[m.key]));

                return (
                  <th key={m.key} className="py-3 px-2.5 text-center">
                    <div className="flex flex-col items-center gap-1.5">
                      <span>{m.label}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSaveData((prev) => {
                            const nextCharacters = { ...prev.characters };
                            for (const c of filteredCharacters) {
                              const cur = nextCharacters[c.id] || createEmptyCharacterState();
                              nextCharacters[c.id] = {
                                ...cur,
                                milestones: {
                                  ...cur.milestones,
                                  [m.key]: !allColChecked,
                                },
                              };
                            }
                            return { ...prev, characters: nextCharacters };
                          });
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
              <th className="py-3 px-3 text-center">Marcos</th>
              <th className="py-3 px-2 text-center w-[92px]">Linha</th>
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
                  <td className="py-2 px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70">
                    <CharacterBadge
                      char={char}
                      isDragging={draggedCharId === char.id}
                      isDragOver={dragOverCharId === char.id}
                    />
                  </td>
                  <td className="py-2 px-2 text-center">
                    <PowerSelect
                      value={st.powerRange}
                      onChange={(val) => setCharacterPowerRange(char.id, val)}
                    />
                  </td>
                  {milestoneCols.map((m) => (
                    <td key={m.key} className="py-2 px-2 text-center">
                      <CheckBoxButton
                        checked={Boolean(ms[m.key])}
                        onChange={(val) =>
                          updateCharacter(char.id, (prev) => ({
                            ...prev,
                            milestones: { ...prev.milestones, [m.key]: val },
                          }))
                        }
                      />
                    </td>
                  ))}
                  <td className="py-2 px-3 text-center font-mono text-xs">
                    <span
                      className={`px-2.5 py-1 rounded-md border font-medium ${
                        allRowDone
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                          : 'bg-zinc-900 text-zinc-300 border-zinc-800'
                      }`}
                    >
                      {count}/{milestoneCols.length}
                    </span>
                  </td>
                  <td className="py-2 px-2 text-center">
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
            onClick={handleManualWeeklyReset}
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
    </div>
  );

  return (
    <div className="min-h-screen bg-[#090d16] text-zinc-100 flex flex-col">
      <header className="sticky top-0 z-30 bg-[#0d1320]/95 backdrop-blur-md border-b border-zinc-800/90 shadow-md">
        <div className="max-w-[1640px] mx-auto px-3 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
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

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar personagem..."
              className="bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 w-44 sm:w-56"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJsonFile}
              className="hidden"
            />
          </div>
        </div>

        <div className="max-w-[1640px] mx-auto px-3 sm:px-6 pb-3 flex items-center gap-1.5 overflow-x-auto">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const isWeekly = tab.id === 'weekly';
            const tabClass = active
              ? isWeekly
                ? 'bg-teal-600/90 text-white border-teal-400/75 shadow-sm shadow-teal-600/30'
                : 'bg-indigo-600 text-white border-indigo-400/70 shadow-sm shadow-indigo-600/30'
              : isWeekly
              ? 'bg-teal-950/45 text-teal-200 border-teal-500/35 hover:bg-teal-900/55 hover:text-white'
              : 'bg-[#111827] text-zinc-300 border-zinc-800/90 hover:bg-zinc-800/70 hover:text-white';

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-medium whitespace-nowrap transition-all border ${tabClass}`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {bannerMsg && (
        <div className="max-w-[1640px] w-full mx-auto px-3 sm:px-6 pt-3">
          <div className="flex items-center justify-between gap-3 bg-indigo-950/50 border border-indigo-500/35 text-indigo-100 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm">
            <span>{bannerMsg}</span>
            <button
              type="button"
              onClick={() => setBannerMsg(null)}
              className="text-indigo-300 hover:text-white font-bold px-1.5"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <main className="max-w-[1640px] w-full mx-auto px-3 sm:px-6 py-5 flex-1">
        {activeTab === 'weekly' && renderWeeklyTab()}
        {activeTab === 'earrings' && renderEarringsTab()}
        {activeTab === 'voidSet' && renderVoidSetTab()}
        {activeTab === 'voidAcc' && renderVoidAccTab()}
        {activeTab === 'voidCalc' && renderVoidCalcTab()}
        {activeTab === 'runes' && renderRunesTab()}
        {activeTab === 'awakening' && renderAwakeningTab()}
        {activeTab === 'milestones' && renderMilestonesTab()}
        {activeTab === 'settings' && renderSettingsTab()}
      </main>

      <footer className="border-t border-zinc-800/80 bg-[#0d1320] py-3 px-4 text-center text-xs text-zinc-500">
        Arraste qualquer linha de personagem para reordenar • Dados salvos automaticamente no navegador
      </footer>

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