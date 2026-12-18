export const AWAKENING_CORE_TYPES = {
  criacao: {
    id: 'criacao',
    label: 'Núcleo de Apoio da Criação',
    shortLabel: 'Criação',
    accentClass: 'border-amber-400/80 bg-amber-500/15 text-amber-200',
    diamondColorClass: 'text-amber-400',
    properties: [
      { key: 'attack', label: 'Ataque', min: 104, max: 500, isPercent: false, step: 1 },
      { key: 'defense', label: 'Defesa', min: 152, max: 350, isPercent: false, step: 1 },
      { key: 'hp', label: 'HP', min: 152, max: 350, isPercent: false, step: 1 },
      { key: 'specialAttack', label: 'Ataque Especial', min: 107, max: 800, isPercent: false, step: 1 },
      { key: 'specialDefense', label: 'Defesa Especial', min: 164, max: 560, isPercent: false, step: 1 },
      { key: 'hpRecovery', label: 'Recuperação de HP', min: 3.12, max: 15.0, isPercent: true, step: 0.01 },
      { key: 'mpRecovery', label: 'Recuperação de MP/AP', min: 1.05, max: 6.0, isPercent: true, step: 0.01 },
      { key: 'contaminationResist', label: 'Resistência a Contaminação', min: 1.04, max: 5.0, isPercent: true, step: 0.01 },
    ],
  },
  destruicao: {
    id: 'destruicao',
    label: 'Núcleo de Apoio da Destruição',
    shortLabel: 'Destruição',
    accentClass: 'border-rose-400/80 bg-rose-500/15 text-rose-200',
    diamondColorClass: 'text-rose-400',
    properties: [
      { key: 'critChance', label: 'Aumento da Chance de Crítico', min: 1.52, max: 3.5, isPercent: true, step: 0.01 },
      { key: 'critDamage', label: 'Dano Crítico', min: 10.17, max: 27.0, isPercent: true, step: 0.01 },
      { key: 'backAttackDmg', label: 'Dano de Ataque pelas Costas', min: 1.04, max: 5.0, isPercent: true, step: 0.01 },
      { key: 'hellSpearChance', label: 'Chance de Lança Infernal', min: 0.53, max: 3.5, isPercent: true, step: 0.01 },
      { key: 'hellSpearDamage', label: 'Dano da Lança Infernal', min: 119, max: 2000, isPercent: false, step: 1 },
      { key: 'hpDrain', label: 'Absorção de HP', min: 103, max: 400, isPercent: false, step: 1 },
      { key: 'mpDrain', label: 'Absorção de MP/AP', min: 103, max: 400, isPercent: false, step: 1 },
      { key: 'contaminationResist', label: 'Resistência a Contaminação', min: 1.04, max: 5.0, isPercent: true, step: 0.01 },
    ],
  },
  harmonia: {
    id: 'harmonia',
    label: 'Núcleo de Apoio da Harmonia',
    shortLabel: 'Harmonia',
    accentClass: 'border-sky-400/80 bg-sky-500/15 text-sky-200',
    diamondColorClass: 'text-sky-400',
    properties: [
      { key: 'allSkillDmg', label: 'Dano de Todas as Habilidades', min: 1.02, max: 3.0, isPercent: true, step: 0.01 },
      { key: 'normalSkillDmg', label: 'Dano de Habilidade Normal', min: 1.03, max: 4.0, isPercent: true, step: 0.01 },
      { key: 'mp4Dmg', label: 'Dano de Habilidade de 4ª Barra', min: 1.06, max: 7.0, isPercent: true, step: 0.01 },
      { key: 'awakeningSkillDmg', label: 'Dano de Habilidade de Despertar', min: 1.09, max: 10.0, isPercent: true, step: 0.01 },
      { key: 'bossDmg', label: 'Dano Causado a Chefes', min: 1.04, max: 5.0, isPercent: true, step: 0.01 },
      { key: 'bossDmgReduction', label: 'Redução de Dano de Chefes', min: 1.04, max: 5.0, isPercent: true, step: 0.01 },
      { key: 'petMpRecovery', label: 'Recuperação de MP de Mascote', min: 1.03, max: 4.0, isPercent: true, step: 0.01 },
      { key: 'contaminationResist', label: 'Resistência a Contaminação', min: 1.04, max: 5.0, isPercent: true, step: 0.01 },
    ],
  },
};

export const AWAKENING_TREE_WIDTH = 660;
export const AWAKENING_TREE_HEIGHT = 360;

// Despertar 1 (ramificação superior — 13 nós sequenciais)
export const D1_TREE_NODES = [
  { id: 'd1_0', branch: 'd1', index: 0, kind: 'skill', label: 'Skill 1', attack: 50, x: 52, y: 140 },
  { id: 'd1_1', branch: 'd1', index: 1, kind: 'core', coreType: 'criacao', x: 100, y: 92 },
  { id: 'd1_2', branch: 'd1', index: 2, kind: 'core', coreType: 'destruicao', x: 140, y: 56 },
  { id: 'd1_3', branch: 'd1', index: 3, kind: 'core', coreType: 'harmonia', x: 180, y: 92 },
  { id: 'd1_4', branch: 'd1', index: 4, kind: 'skill', label: 'Skill 2', attack: 100, x: 228, y: 140 },
  { id: 'd1_5', branch: 'd1', index: 5, kind: 'core', coreType: 'criacao', x: 276, y: 92 },
  { id: 'd1_6', branch: 'd1', index: 6, kind: 'core', coreType: 'destruicao', x: 316, y: 56 },
  { id: 'd1_7', branch: 'd1', index: 7, kind: 'core', coreType: 'harmonia', x: 356, y: 92 },
  { id: 'd1_8', branch: 'd1', index: 8, kind: 'skill', label: 'Skill 3', attack: 150, x: 404, y: 140 },
  { id: 'd1_9', branch: 'd1', index: 9, kind: 'core', coreType: 'criacao', x: 452, y: 92 },
  { id: 'd1_10', branch: 'd1', index: 10, kind: 'core', coreType: 'destruicao', x: 492, y: 56 },
  { id: 'd1_11', branch: 'd1', index: 11, kind: 'core', coreType: 'harmonia', x: 532, y: 92 },
  { id: 'd1_12', branch: 'd1', index: 12, kind: 'skill', label: 'Skill 4', attack: 200, x: 580, y: 140 },
];

// Despertar 2 / Liberação (ramificação inferior — 9 nós sequenciais a partir de d1_4)
export const D2_TREE_NODES = [
  { id: 'd2_0', branch: 'd2', index: 0, kind: 'skill', label: 'Liberação 1', attack: 50, x: 292, y: 224 },
  { id: 'd2_1', branch: 'd2', index: 1, kind: 'core', coreType: 'criacao', x: 332, y: 266 },
  { id: 'd2_2', branch: 'd2', index: 2, kind: 'skill', label: 'Liberação 2', attack: 50, x: 374, y: 308 },
  { id: 'd2_3', branch: 'd2', index: 3, kind: 'core', coreType: 'destruicao', x: 416, y: 266 },
  { id: 'd2_4', branch: 'd2', index: 4, kind: 'skill', label: 'Liberação 3', attack: 75, x: 456, y: 224 },
  { id: 'd2_5', branch: 'd2', index: 5, kind: 'core', coreType: 'criacao', x: 496, y: 266 },
  { id: 'd2_6', branch: 'd2', index: 6, kind: 'skill', label: 'Liberação 4', attack: 75, x: 538, y: 308 },
  { id: 'd2_7', branch: 'd2', index: 7, kind: 'core', coreType: 'destruicao', x: 580, y: 266 },
  { id: 'd2_8', branch: 'd2', index: 8, kind: 'skill', label: 'Liberação 5', attack: 200, x: 618, y: 224 },
];

export const ALL_AWAKENING_NODES = [...D1_TREE_NODES, ...D2_TREE_NODES];

// Índice mínimo do Despertar 1 exigido para liberar o início do Despertar 2 (Skill 2 de D1)
export const D2_REQUIRED_D1_INDEX = 4;

export function getCorePropertyDef(coreType, statKey) {
  const group = AWAKENING_CORE_TYPES[coreType];
  if (!group) return null;
  return group.properties.find((p) => p.key === statKey) || null;
}

export function clampCoreValue(propDef, rawValue) {
  if (!propDef) return 0;
  const num = Number(rawValue);
  if (!Number.isFinite(num)) return propDef.min;
  const clamped = Math.min(propDef.max, Math.max(propDef.min, num));
  return propDef.isPercent ? Math.round(clamped * 100) / 100 : Math.round(clamped);
}

export function formatCorePropertyValue(propDef, value) {
  if (!propDef) return '';
  const num = Number(value) || 0;
  return propDef.isPercent ? `+ ${num.toFixed(2)}%` : `+ ${Math.round(num)}`;
}

/**
 * Classifica o grau (cor in-game) do valor de um Núcleo de Apoio do Despertar
 * segundo a tabela oficial KOG (tableUID=690 — Grupo de Propriedade):
 * - Grupo 1 (Top 0%–10%, >= 90% da faixa): Ancestral (Vermelho)
 * - Grupo 2 (Top 10%–25%, >= 75% da faixa): Lendário (Lilás)
 * - Grupo 3 (Top 25%–50%, >= 50% da faixa): Épico (Amarelo)
 * - Grupo 4 (Top 50%–80%, >= 20% da faixa): Raro (Azul)
 * - Grupo 5 (Top 80%–100%, < 20% da faixa): Normal (Branco)
 */
export function getAwakeningRollGrade(propDef, value) {
  if (!propDef || propDef.max <= propDef.min) return 'normal';
  const num = Number(value);
  if (!Number.isFinite(num)) return 'normal';
  const ratio = Math.max(0, Math.min(1, (num - propDef.min) / (propDef.max - propDef.min)));
  if (ratio >= 0.9) return 'ancestral';
  if (ratio >= 0.75) return 'lendario';
  if (ratio >= 0.5) return 'epico';
  if (ratio >= 0.2) return 'raro';
  return 'normal';
}
