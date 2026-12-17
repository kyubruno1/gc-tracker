import rawTitles from './titlesData.json';

export const TITLE_RARITY_META = {
  normal: {
    id: 'normal',
    label: 'Normal',
    borderClass: 'border-zinc-600/80',
    badgeClass: 'bg-zinc-700/30 text-zinc-200 border-zinc-500/50',
    textClass: 'text-zinc-200',
    glowHex: '#94a3b8',
  },
  raro: {
    id: 'raro',
    label: 'Raro',
    borderClass: 'border-sky-400/80',
    badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/55',
    textClass: 'text-sky-300',
    glowHex: '#38bdf8',
  },
  epico: {
    id: 'epico',
    label: 'Épico',
    borderClass: 'border-amber-400/80',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/55',
    textClass: 'text-amber-300',
    glowHex: '#f59e0b',
  },
  lendario: {
    id: 'lendario',
    label: 'Lendário',
    borderClass: 'border-purple-400/85',
    badgeClass: 'bg-purple-500/20 text-purple-200 border-purple-400/55',
    textClass: 'text-purple-300',
    glowHex: '#c084fc',
  },
  ancestral: {
    id: 'ancestral',
    label: 'Ancestral',
    borderClass: 'border-rose-500/90',
    badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-500/60',
    textClass: 'text-rose-400',
    glowHex: '#f43f5e',
  },
};

export const TITLE_RARITY_ORDER = {
  ancestral: 5,
  lendario: 4,
  epico: 3,
  raro: 2,
  normal: 1,
};

export function getTitleRarityMeta(rarityId) {
  return TITLE_RARITY_META[rarityId] || TITLE_RARITY_META.normal;
}

export const TITLES_CATALOG = rawTitles.map((t) => ({
  id: `title_${t.id}`,
  numId: t.id,
  name: t.n,
  rarity: t.r || 'normal',
  tier: getTitleRarityMeta(t.r).label,
  image: t.img || '',
  stats: t.s || {},
  propertiesRaw: t.pr || [],
  missionEffects: t.me || [],
  description: t.d || '',
}));

export const TITLES_BY_ID = Object.fromEntries(
  TITLES_CATALOG.map((t) => [t.id, t])
);
