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
  { id: 'characters', label: 'Personagens' },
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

export const EARRING_COSTS = {
  LEG_EARRING_CORES: 150,
  LEG_PIERCING_CORES: 150,
  CHAOS_EARRING_CORES: 100,
  CHAOS_EARRING_FRAGS: 200,
  CHAOS_PIERCING_CORES: 100,
  CHAOS_PIERCING_FRAGS: 200,
};
