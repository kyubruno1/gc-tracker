export const CHASE_COLUMNS = [
  {
    id: 'comum',
    label: 'Comum',
    accent: 'text-rose-300 border-rose-500/35 bg-rose-500/10',
    nodes: [
      {
        key: 'attack',
        label: 'Ataque',
        statKey: 'attack',
        perPoint: 10,
        maxPoints: 200,
        isPercent: false,
        shortIcon: 'ATK',
        iconClass: 'from-rose-600/80 to-red-950/90 border-rose-400/60 text-rose-100',
      },
      {
        key: 'defense',
        label: 'Defesa',
        statKey: 'defense',
        perPoint: 6,
        maxPoints: 200,
        isPercent: false,
        shortIcon: 'DEF',
        iconClass: 'from-sky-600/80 to-blue-950/90 border-sky-400/60 text-sky-100',
      },
      {
        key: 'hpMaxPct',
        label: 'Aumento de HP Máx.',
        statKey: null,
        perPoint: 0.5,
        maxPoints: 50,
        isPercent: true,
        shortIcon: 'HP%',
        iconClass: 'from-red-600/80 to-rose-950/90 border-red-400/60 text-red-100',
      },
      {
        key: 'initialMp',
        label: 'MP/AP Inicial',
        statKey: null,
        perPoint: 2,
        maxPoints: 50,
        isPercent: false,
        shortIcon: 'MP',
        iconClass: 'from-blue-600/80 to-indigo-950/90 border-blue-400/60 text-blue-100',
      },
    ],
  },
  {
    id: 'missao',
    label: 'Missão',
    accent: 'text-fuchsia-300 border-fuchsia-500/35 bg-fuchsia-500/10',
    nodes: [
      {
        key: 'allSkillDmg',
        label: 'Dano de Todas as Habilidades',
        statKey: 'allSkillDmg',
        perPoint: 0.2,
        maxPoints: 100,
        isPercent: true,
        shortIcon: 'SKL',
        iconClass: 'from-fuchsia-600/80 to-purple-950/90 border-fuchsia-400/60 text-fuchsia-100',
      },
      {
        key: 'polarize',
        label: 'Dano ao Atacar/Ser Atacado',
        statKey: 'polarize',
        perPoint: 0.15,
        maxPoints: 50,
        isPercent: true,
        shortIcon: 'POL',
        iconClass: 'from-purple-600/80 to-indigo-950/90 border-purple-400/60 text-purple-100',
      },
      {
        key: 'bossDmg',
        label: 'Dano Causado a Chefes',
        statKey: 'bossDmg',
        perPoint: 0.25,
        maxPoints: 50,
        isPercent: true,
        shortIcon: 'BOS',
        iconClass: 'from-indigo-600/80 to-slate-950/90 border-indigo-400/60 text-indigo-100',
      },
      {
        key: 'bossDmgReduction',
        label: 'Redução de Dano de Chefes',
        statKey: 'bossDmgReduction',
        perPoint: 0.4,
        maxPoints: 50,
        isPercent: true,
        shortIcon: 'RED',
        iconClass: 'from-pink-600/80 to-rose-950/90 border-pink-400/60 text-pink-100',
      },
      {
        key: 'contaminationResist',
        label: 'Resistência a Contaminação',
        statKey: 'contaminationResist',
        perPoint: 0.07,
        maxPoints: 100,
        isPercent: true,
        shortIcon: 'RES',
        iconClass: 'from-emerald-600/80 to-teal-950/90 border-emerald-400/60 text-emerald-100',
      },
    ],
  },
  {
    id: 'suporte',
    label: 'Suporte',
    accent: 'text-amber-300 border-amber-500/35 bg-amber-500/10',
    nodes: [
      {
        key: 'mpCostReduction',
        label: 'Redução do Custo de MP/AP de Habilidades',
        statKey: 'mpCostReduction',
        perPoint: 0.2,
        maxPoints: 100,
        isPercent: true,
        shortIcon: 'MP-',
        iconClass: 'from-cyan-600/80 to-sky-950/90 border-cyan-400/60 text-cyan-100',
      },
      {
        key: 'generalCD',
        label: 'Redução do Tempo de Espera de Habilidades',
        statKey: 'generalCD',
        perPoint: 0.2,
        maxPoints: 100,
        isPercent: true,
        shortIcon: 'CD-',
        iconClass: 'from-sky-500/80 to-blue-950/90 border-sky-300/60 text-sky-100',
      },
      {
        key: 'expBonus',
        label: 'Ganho Adicional de EXP',
        statKey: 'expBonus',
        perPoint: 1,
        maxPoints: 100,
        isPercent: true,
        shortIcon: 'EXP',
        iconClass: 'from-amber-500/80 to-orange-950/90 border-amber-300/60 text-amber-100',
      },
      {
        key: 'gpBonus',
        label: 'Ganho Adicional de GP',
        statKey: 'gpBonus',
        perPoint: 1,
        maxPoints: 100,
        isPercent: true,
        shortIcon: 'GP',
        iconClass: 'from-yellow-500/80 to-amber-950/90 border-yellow-300/60 text-yellow-100',
      },
    ],
  },
];

export const ALL_CHASE_NODES = CHASE_COLUMNS.flatMap((col) =>
  col.nodes.map((node) => ({ ...node, columnId: col.id }))
);

export const CHASE_NODE_MAP = Object.fromEntries(
  ALL_CHASE_NODES.map((node) => [node.key, node])
);

export function createDefaultChaseAllocations() {
  const out = {};
  for (const node of ALL_CHASE_NODES) {
    out[node.key] = 0;
  }
  return out;
}

export function sanitizeChaseAllocations(raw) {
  const out = createDefaultChaseAllocations();
  if (!raw || typeof raw !== 'object') return out;
  for (const node of ALL_CHASE_NODES) {
    const val = Math.floor(Number(raw[node.key]) || 0);
    out[node.key] = Math.max(0, Math.min(node.maxPoints, val));
  }
  return out;
}

export function getSpentChasePoints(allocations) {
  const clean = sanitizeChaseAllocations(allocations);
  return Object.values(clean).reduce((acc, v) => acc + v, 0);
}

export function formatChaseValue(node, points) {
  const raw = (Number(points) || 0) * node.perPoint;
  if (node.isPercent) {
    return `${(Math.round(raw * 100) / 100).toFixed(2)}%`;
  }
  return Math.round(raw).toLocaleString('pt-BR');
}

export function calculateChaseBonuses(allocations) {
  const clean = sanitizeChaseAllocations(allocations);
  const stats = {};
  const extraEffects = {};
  let spentPoints = 0;

  for (const node of ALL_CHASE_NODES) {
    const pts = clean[node.key] || 0;
    spentPoints += pts;
    if (pts <= 0) continue;
    const val = Math.round(pts * node.perPoint * 100) / 100;
    if (node.statKey) {
      stats[node.statKey] = Math.round(((stats[node.statKey] || 0) + val) * 100) / 100;
    } else {
      extraEffects[node.key] = val;
    }
  }

  return { stats, extraEffects, spentPoints };
}
