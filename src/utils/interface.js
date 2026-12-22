import { CHARACTERS } from '../constants/characters';
import { TABS, ACCOUNT_SUBTABS, VOID_SUBTABS, PROGRESSION_SUBTABS } from '../constants/gameData';

export const THEMES = {
  Original: '#6366f1', Oceano: '#0284c7', Esmeralda: '#059669', Carmesim: '#dc2626',
  Chama: '#ea580c', Sakura: '#db2777', Monocromático: '#71717a',
};
export const DENSITIES = { normal: 'Confortável', compact: 'Compacta', ultra: 'Ultracompacta' };
export const SETTINGS = { appearance: 'Aparência', characters: 'Personagens', equipment: 'Equipamentos', void: 'Vazio', dashboard: 'Painel de Resumo', sharing: 'Compartilhamento', data: 'Dados e Nuvem', about: 'Sobre' };
const groups = { account: ACCOUNT_SUBTABS, void: VOID_SUBTABS, progression: PROGRESSION_SUBTABS,
  settings: Object.entries(SETTINGS).map(([id, label]) => ({ id, label })) };
export const ROUTES = Object.fromEntries(TABS.flatMap(tab => groups[tab.id]
  ? groups[tab.id].map(sub => [tab.id + '/' + sub.id, tab.label + ' › ' + sub.label])
  : [[tab.id, tab.label]]));
export const CARDS = {
  weekly: 'Semanais globais', boxes: 'Calculadora Void', void: 'Equipamentos do Vazio', mains: 'Mains, brincos e endgame',
  million: 'Personagens com 1M+ AT', elite: 'Personagens com 1,5M+ AT', awakening: 'Despertar',
  earrings: 'Brincos completos', cores: 'Núcleos dimensionais', average: 'AT médio', total: 'AT da conta',
  gain: 'Ganho semanal de AT', bis: 'Equipamentos BiS', heroes: 'Heróis de Vermécia', cards: 'Cartas de Monstro', visuals: 'Visual Chase',
  best: 'Maior AT da conta', titles: 'Títulos distintos equipados',
};
export const PRESETS = {
  Original: ['weekly', 'boxes', 'void', 'mains'],
  Farmeiro: ['weekly', 'boxes', 'cores', 'earrings'],
  Endgame: ['average', 'total', 'gain', 'bis', 'million', 'elite', 'best', 'awakening'],
  Colecionador: ['heroes', 'cards', 'visuals', 'titles'],
};
export const APPEARANCE = {
  accent: THEMES.Original, matchCharacter: false, density: 'normal', home: 'weekly', remember: false,
  sidebar: 'avatar', tables: 'avatar', ranking: 'avatar', showcase: 'art', png: 'art',
  scale: 100, opacity: 100, glow: true, motion: false,
};
export const DASHBOARD = { showDashboard: true, cards: PRESETS.Original };
export const ROSTER = { hidden: [], excluded: [] };

export function readInterface(raw = {}) {
  const p = raw || {};
  const result = { ...APPEARANCE, ...DASHBOARD, ...ROSTER, lastRoute: 'weekly', lastChar: null };
  for (const key of Object.keys(result)) {
    if (typeof result[key] === 'boolean' && typeof p[key] === 'boolean') result[key] = p[key];
  }
  if (typeof p.accent === 'string' && /^#[a-f0-9]{6}$/i.test(p.accent)) result.accent = p.accent;
  if (p.compactMode) result.density = 'compact';
  if (Object.keys(DENSITIES).includes(p.density)) result.density = p.density;
  for (const key of ['home', 'lastRoute']) {
    if (Object.keys(ROUTES).includes(p[key])) result[key] = p[key];
  }
  if (p.home === 'last') result.home = 'last';
  const ids = CHARACTERS.map(c => c.id);
  if (ids.includes(p.lastChar)) result.lastChar = p.lastChar;
  for (const key of ['hidden', 'excluded']) {
    if (Array.isArray(p[key])) result[key] = ids.filter(id => p[key].includes(id));
  }
  if (Array.isArray(p.cards)) result.cards = [...new Set(p.cards.filter(id => Object.keys(CARDS).includes(id)))];
  for (const key of ['sidebar', 'tables', 'ranking', 'showcase', 'png']) {
    if (['avatar', 'art', 'none'].includes(p[key]) && !(key === 'png' && p[key] === 'none')) result[key] = p[key];
  }
  for (const [key, min, max] of [['scale', 60, 130], ['opacity', 10, 100]]) {
    if (Number.isFinite(p[key])) result[key] = Math.max(min, Math.min(max, p[key]));
  }
  return result;
}

export function themeVars(color) {
  if (!color || color === THEMES.Original) return {};
  const rgb = color.slice(1).match(/../g).map(hex => parseInt(hex, 16));
  const light = rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114;
  const shades = [95, 85, 72, 55, 28, 0, light > 150 ? -54 : -22, -60, -72, -82];
  return Object.fromEntries(shades.map((weight, i) => [
    '--color-indigo-' + (i ? i * 100 : 50),
    'color-mix(in srgb, ' + color + ', ' + (weight < 0 ? 'black' : 'white') + ' ' + Math.abs(weight) + '%)',
  ]));
}
