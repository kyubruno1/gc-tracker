export const VOID_SET_PIECES = [
  { key: 'weapon', label: 'Arma' },
  { key: 'helm', label: 'Elmo' },
  { key: 'upper', label: 'Cota' },
  { key: 'lower', label: 'Calça' },
  { key: 'gloves', label: 'Luvas' },
  { key: 'shoes', label: 'Botas' },
  { key: 'cape', label: 'Capa' },
];

export const VOID_ACC_PIECES = [
  { key: 'diadema', label: 'Diadema' },
  { key: 'mascara', label: 'Máscara' },
  { key: 'asas', label: 'Asas' },
  { key: 'facas', label: 'Facas' },
  { key: 'escudos', label: 'Escudos' },
];

export const D1_COSTS = [20, 30, 40, 50, 40, 50, 60, 70, 60, 70, 80, 100, 100];
export const D2_COSTS = [50, 40, 50, 60, 70, 60, 70, 80, 100];

export const D1_STEPS = D1_COSTS.map((cost, idx) => ({
  id: `d1_${idx}`,
  type: idx === 0 || idx === 3 || idx === 7 || idx === D1_COSTS.length - 1 ? 'Skill' : 'Núcleo',
  cost,
}));

export const D2_STEPS = D2_COSTS.map((cost, idx) => ({
  id: `d2_${idx}`,
  type: idx % 2 === 0 ? 'Skill' : 'Núcleo',
  cost,
}));

export const MILESTONE_KEYS = [
  { key: 'arma17', label: 'Arma +17' },
  { key: 'andar30', label: 'Andar 30' },
  { key: 'quatroSkill', label: '4ª Skill' },
  { key: 'esquiva2', label: 'Esquiva 2' },
  { key: 'despertar1', label: 'Despertar 1' },
  { key: 'despertar2', label: 'Despertar Liberação' },
  { key: 'brincosLendarios', label: 'Brincos Lendários' },
  { key: 'piercingLendarios', label: 'Piercing Lendário' },
  { key: 'brincosCaos', label: 'Brincos do Caos' },
  { key: 'piercingCaos', label: 'Piercing do Caos' },
  { key: 'tornozeleira1', label: 'Tornozeleira 1' },
  { key: 'tornozeleira2', label: 'Tornozeleira 2' },
  { key: 'tornozeleira3', label: 'Tornozeleira 3' },
  { key: 'tornozeleira4', label: 'Tornozeleira 4' },
  { key: 'tornozeleira5', label: 'Tornozeleira 5' },
  { key: 'colar', label: 'Colar' },
  { key: 'tituloVoid1Bolado', label: 'Título Void 1 Bolado' },
];

export const WEEKLY_COLUMNS = [
  { key: 'furnace', label: 'Fornalha' },
  { key: 'altar', label: 'Altar' },
  { key: 'tower', label: 'Torre' },
  { key: 'voidArmor', label: 'Void Armadura' },
  { key: 'voidAcc', label: 'Void Acessório' },
  { key: 'abyssPath', label: 'Caminho Abissal' },
];

export const DEFAULT_WEEKLY_CRITERIA = {
  furnace: false,
  altar: false,
  tower: true,
  voidArmor: true,
  voidAcc: true,
  abyssPath: false,
};

export const TABS = [
  { id: 'account', label: 'Conta' },
  { id: 'weekly', label: 'Semanais' },
  { id: 'void', label: 'Vazio' },
  { id: 'progression', label: 'Progressão' },
  { id: 'settings', label: 'Configuração' },
];

export const ACCOUNT_SUBTABS = [
  { id: 'characters', label: 'Personagens' },
  { id: 'overview', label: 'Resumo' },
  { id: 'chase', label: 'Ponto Chase' },
  { id: 'monsterCards', label: 'Cartas de Monstro' },
  { id: 'heroes', label: 'Heróis de Vermécia' },
  { id: 'visualChase', label: 'Visual Chase' },
];

export const VOID_SUBTABS = [
  { id: 'voidCalc', label: 'Calculadora caixa do vazio' },
  { id: 'voidSet', label: 'Armaduras do Vazio' },
  { id: 'voidAcc', label: 'Acessórios do Vazio' },
];

export const PROGRESSION_SUBTABS = [
  { id: 'milestones', label: 'Marcos' },
  { id: 'attackHistory', label: 'Evolução de AT' },
  { id: 'awakening', label: 'Despertar' },
  { id: 'earrings', label: 'Brincos' },
  { id: 'runes', label: 'Runas Raiva' },
];

export const COLLECTION_SUBTABS = [
  { id: 'monsterCards', label: 'Cartas de Monstro' },
  { id: 'heroes', label: 'Heróis de Vermécia' },
  { id: 'visualChase', label: 'Visual Chase' },
];

export const MONSTER_CARD_MAX_LEVEL = 2500;

export const MONSTER_CARD_CYCLE = [
  { offset: 5, key: 'defense', label: 'Defesa', tier1: 20, tier2: 40, isPercent: false },
  { offset: 10, key: 'attack', label: 'Ataque', tier1: 45, tier2: 85, isPercent: false },
  { offset: 15, key: 'hp', label: 'Vitalidade', tier1: 20, tier2: 40, isPercent: false },
  { offset: 20, key: 'specialAttack', label: 'Ataque Especial', tier1: 50, tier2: 70, isPercent: false },
  { offset: 25, key: 'mpRecovery', label: 'Recuperação de MP/AP', tier1: 0.2, tier2: 0.4, isPercent: true },
  { offset: 30, key: 'specialDefense', label: 'Defesa Especial', tier1: 20, tier2: 40, isPercent: false },
  { offset: 35, key: 'critChance', label: 'Acerto Crítico', tier1: 0.1, tier2: 0.2, isPercent: true },
  { offset: 40, key: 'hpRecovery', label: 'Recuperação de HP', tier1: 0.2, tier2: 0.4, isPercent: true },
  { offset: 45, key: 'critDamage', label: 'Dano Crítico', tier1: 0.6, tier2: 1.0, isPercent: true },
  { offset: 50, key: 'chasePoints', label: 'Ponto Chase', tier1: 1, tier2: 1, isPercent: false, highlight: true },
];

export const MONSTER_CARD_MILESTONES = Array.from(
  { length: MONSTER_CARD_MAX_LEVEL / 5 },
  (_, idx) => {
    const level = (idx + 1) * 5;
    const step = MONSTER_CARD_CYCLE[idx % MONSTER_CARD_CYCLE.length];
    const amount = level <= 1000 ? step.tier1 : step.tier2;
    const reward =
      step.key === 'chasePoints'
        ? `${step.label} +${amount}`
        : step.isPercent
          ? `${step.label} + ${amount.toFixed(2)}%`
          : `${step.label} + ${amount}`;

    return {
      level,
      key: step.key,
      amount,
      isPercent: step.isPercent,
      reward,
      highlight: Boolean(step.highlight),
    };
  }
);

export const HERO_LV85_MILESTONES = [
  { count: 1, label: 'Atinja Nv. 85 em 1 Personagem(ns)', reward: 'Vitalidade + 100', stat: { hp: 100 } },
  { count: 3, label: 'Atinja Nv. 85 em 3 Personagem(ns)', reward: 'Dano Crítico + 10.00%', stat: { critDamage: 10 } },
  { count: 5, label: 'Atinja Nv. 85 em 5 Personagem(ns)', reward: 'Acerto Crítico + 5.00%', stat: { critChance: 5 } },
  { count: 10, label: 'Atinja Nv. 85 em 10 Personagem(ns)', reward: 'Ganho de EXP Adicional + 2.50%', stat: { expBonus: 2.5 } },
];

export const HERO_AWAKENING_MILESTONES = [
  { count: 1, label: 'Desperte 1 Personagem(ns)', reward: 'Vitalidade + 1000', stat: { hp: 1000 } },
  { count: 3, label: 'Desperte 3 Personagem(ns)', reward: 'Dano Crítico + 10.00%', stat: { critDamage: 10 } },
  { count: 5, label: 'Desperte 5 Personagem(ns)', reward: 'Acerto Crítico + 3.00%', stat: { critChance: 3 } },
  { count: 10, label: 'Desperte 10 Personagem(ns)', reward: 'Ganho de EXP Adicional + 5.00%', stat: { expBonus: 5 } },
];

export const HERO_AWAKENING_LIBERATION_MILESTONES = [
  { count: 1, label: 'Alcance Despertar - Liberação com 1 Personagem', reward: 'Dano de Habilidade de Despertar + 1.50%', stat: { awakeningSkillDmg: 1.5 } },
  { count: 3, label: 'Alcance Despertar - Liberação com 3 Personagens', reward: 'Ataque Especial + 200', stat: { specialAttack: 200 } },
  { count: 5, label: 'Alcance Despertar - Liberação com 5 Personagens', reward: 'Dano de Habilidade de Despertar + 3.50%', stat: { awakeningSkillDmg: 3.5 } },
  { count: 10, label: 'Alcance Despertar - Liberação com 10 Personagens', reward: 'Dano Crítico + 10.00%', stat: { critDamage: 10 } },
];

export const EARRING_COSTS = {
  LEG_EARRING_CORES: 150,
  LEG_PIERCING_CORES: 150,
  CHAOS_EARRING_CORES: 100,
  CHAOS_EARRING_FRAGS: 200,
  CHAOS_PIERCING_CORES: 100,
  CHAOS_PIERCING_FRAGS: 200,
};

export const VOID_RUNS = [
  { id: 'armor', weekly: 'voidArmor', label: 'Armadura' },
  { id: 'acc', weekly: 'voidAcc', label: 'Acessório' },
];

// Recompensas por ida. A marcação semanal representa duas idas.
export const VOID_DIFFICULTIES = [
  { id: 'easy', label: 'Fácil', full: 1, half: 2 },
  { id: '2f', label: '2F', full: 2, half: 4 },
  { id: '3f', label: '3F', full: 2, half: 6 },
];
export const VOID_WEEKLY_RUNS = 2;
