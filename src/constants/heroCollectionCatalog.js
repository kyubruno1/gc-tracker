export const HERO_COLLECTION_STAT_META = {
  attack: { label: 'Ataque', isPercent: false, negative: false },
  defense: { label: 'Defesa', isPercent: false, negative: false },
  hp: { label: 'Vitalidade', isPercent: false, negative: false },
  specialAttack: { label: 'Ataque Especial', isPercent: false, negative: false },
  specialDefense: { label: 'Defesa Especial', isPercent: false, negative: false },
  critChance: { label: 'Acerto Crítico', isPercent: true, negative: false },
  critDamageReduction: { label: 'Dano Crítico Recebido', isPercent: true, negative: true },
  critDamage: { label: 'Dano Crítico', isPercent: true, negative: false },
  backAttackDmg: { label: 'Ataques pelas Costas', isPercent: true, negative: false },
};

/**
 * Catálogo oficial da Coleção de Heróis de Vermécia (todos os 25 personagens e suas classes).
 * Valores verificados contra o Efeito de Coleção completo in-game:
 * Ataque +1140 | Defesa +500 | Vitalidade +660 | Ataque Especial +820 | Defesa Especial +360
 * Acerto Crítico +20.00% | Dano Crítico Recebido -30.00% | Dano Crítico +52.50% | Ataques pelas Costas +37.50%
 */
export const HERO_COLLECTION_CATALOG = {
  elesis: [
    { cls: 1, name: 'Espadachim', stats: { attack: 20, hp: 20 } },
    { cls: 2, name: 'Cavaleira', stats: { attack: 30, hp: 30 } },
    { cls: 3, name: 'Gladiadora', stats: { attack: 40, hp: 40 } },
    { cls: 4, name: 'Justiceira', stats: { attack: 50, hp: 50 } },
  ],
  lire: [
    { cls: 1, name: 'Arqueira', stats: { critChance: 1.0, attack: 20 } },
    { cls: 2, name: 'Caçadora', stats: { critChance: 1.0, attack: 30 } },
    { cls: 3, name: 'Guardiã', stats: { critChance: 1.0, attack: 40 } },
    { cls: 4, name: 'Nova', stats: { critChance: 1.0, attack: 50 } },
  ],
  arme: [
    { cls: 1, name: 'Maga', stats: { specialAttack: 20, attack: 20 } },
    { cls: 2, name: 'Alquimista', stats: { specialAttack: 30, attack: 30 } },
    { cls: 3, name: 'Feiticeira', stats: { specialAttack: 40, attack: 40 } },
    { cls: 4, name: 'Arquimaga', stats: { specialAttack: 50, attack: 50 } },
  ],
  lass: [
    { cls: 1, name: 'Ninja', stats: { critChance: 1.0, critDamage: 2.5 } },
    { cls: 2, name: 'Mercenário', stats: { critChance: 1.0, critDamage: 2.5 } },
    { cls: 3, name: 'Vingador', stats: { critChance: 1.0, critDamage: 2.5 } },
    { cls: 4, name: 'Retalhador', stats: { critChance: 1.0, critDamage: 2.5 } },
  ],
  ryan: [
    { cls: 1, name: 'Druida', stats: { hp: 20, backAttackDmg: 3.75 } },
    { cls: 2, name: 'Sentinela', stats: { hp: 30, backAttackDmg: 3.75 } },
    { cls: 3, name: 'Xamã', stats: { hp: 40, backAttackDmg: 3.75 } },
    { cls: 4, name: 'Executor', stats: { hp: 50, backAttackDmg: 3.75 } },
  ],
  ronan: [
    { cls: 1, name: 'Arcano', stats: { specialAttack: 20, specialDefense: 30 } },
    { cls: 2, name: 'Draconiano', stats: { specialAttack: 30, specialDefense: 40 } },
    { cls: 3, name: 'Defensor', stats: { specialAttack: 40, specialDefense: 50 } },
    { cls: 4, name: 'Inquisidor', stats: { specialAttack: 50, specialDefense: 60 } },
  ],
  amy: [
    { cls: 1, name: 'Dançarina', stats: { backAttackDmg: 3.75, hp: 20 } },
    { cls: 2, name: 'Musa', stats: { backAttackDmg: 3.75, hp: 30 } },
    { cls: 3, name: 'Diva', stats: { backAttackDmg: 3.75, hp: 40 } },
    { cls: 4, name: 'Superstar', stats: { backAttackDmg: 3.75, hp: 50 } },
  ],
  jin: [
    { cls: 1, name: 'Lutador', stats: { critChance: 1.0, defense: 30 } },
    { cls: 2, name: 'Mestre', stats: { critChance: 1.0, defense: 40 } },
    { cls: 3, name: 'Monge', stats: { critChance: 1.0, defense: 50 } },
    { cls: 4, name: 'Iluminado', stats: { critChance: 1.0, defense: 60 } },
  ],
  sieghart: [
    { cls: 1, name: 'Gladiador', stats: { attack: 20, critDamage: 2.5 } },
    { cls: 2, name: 'Comandante', stats: { attack: 30, critDamage: 2.5 } },
    { cls: 3, name: 'General', stats: { attack: 40, critDamage: 2.5 } },
    { cls: 4, name: 'Avatar', stats: { attack: 50, critDamage: 2.5 } },
  ],
  mari: [
    { cls: 1, name: 'Tecnomaga', stats: { specialAttack: 20, specialDefense: 30 } },
    { cls: 2, name: 'Duelista', stats: { specialAttack: 30, specialDefense: 40 } },
    { cls: 3, name: 'Polaris', stats: { specialAttack: 40, specialDefense: 50 } },
    { cls: 4, name: 'La Geas', stats: { specialAttack: 50, specialDefense: 60 } },
  ],
  dio: [
    { cls: 1, name: 'Profano', stats: { attack: 20, critDamage: 2.5 } },
    { cls: 2, name: 'Drakar', stats: { attack: 30, critDamage: 2.5 } },
    { cls: 3, name: 'Leviatã', stats: { attack: 40, critDamage: 2.5 } },
    { cls: 4, name: 'Asmodeus', stats: { attack: 50, critDamage: 2.5 } },
  ],
  zero: [
    { cls: 1, name: 'Andarilho', stats: { defense: 30, attack: 20 } },
    { cls: 2, name: 'Peregrino', stats: { defense: 40, attack: 30 } },
    { cls: 3, name: 'Errante', stats: { defense: 50, attack: 40 } },
    { cls: 4, name: 'Insurgente', stats: { defense: 60, attack: 50 } },
  ],
  rey: [
    { cls: 1, name: 'Invocadora', stats: { specialAttack: 20, critDamage: 2.5 } },
    { cls: 2, name: 'Encantrix', stats: { specialAttack: 30, critDamage: 2.5 } },
    { cls: 3, name: 'Princesa de Elyos', stats: { specialAttack: 40, critDamage: 2.5 } },
    { cls: 4, name: 'Imperatriz das Trevas', stats: { specialAttack: 50, critDamage: 2.5 } },
  ],
  lupus: [
    { cls: 1, name: 'Caçador de Recompensas', stats: { critChance: 1.0, critDamageReduction: 5.0 } },
    { cls: 2, name: 'Rastreador', stats: { critChance: 1.0, critDamageReduction: 5.0 } },
    { cls: 3, name: 'Justiceiro', stats: { critChance: 1.0, critDamageReduction: 5.0 } },
    { cls: 4, name: 'Especialista', stats: { critChance: 1.0, critDamageReduction: 5.0 } },
  ],
  lin: [
    { cls: 1, name: 'Sacerdotisa', stats: { specialAttack: 20, hp: 20 } },
    { cls: 2, name: 'Despertada', stats: { specialAttack: 30, hp: 30 } },
    { cls: 3, name: 'Caótica', stats: { specialAttack: 40, hp: 40 } },
    { cls: 4, name: 'Escolhida', stats: { specialAttack: 50, hp: 50 } },
  ],
  azin: [
    { cls: 1, name: 'Guerreiro', stats: { attack: 20, critDamageReduction: 5.0 } },
    { cls: 2, name: 'Ryujin', stats: { attack: 30, critDamageReduction: 5.0 } },
  ],
  holy: [
    { cls: 1, name: 'Paladina', stats: { hp: 20, defense: 30 } },
    { cls: 2, name: 'Templária', stats: { hp: 30, defense: 40 } },
  ],
  edel: [
    { cls: 1, name: 'Capitã', stats: { attack: 20, critChance: 1.0 } },
    { cls: 2, name: 'Major', stats: { attack: 30, critChance: 1.0 } },
  ],
  veigas: [
    { cls: 1, name: 'Destruidor', stats: { specialAttack: 20, critDamage: 2.5 } },
  ],
  decane: [
    { cls: 1, name: 'Bruxa do Caos', stats: { attack: 20, critChance: 1.0 } },
    { cls: 2, name: 'Bruxa Caótica', stats: { attack: 30, critChance: 1.0 } },
  ],
  ai: [
    { cls: 1, name: 'Operadora', stats: { specialAttack: 20, critDamage: 2.5 } },
    { cls: 2, name: 'Supervisora', stats: { specialAttack: 30, critDamage: 2.5 } },
  ],
  kallia: [
    { cls: 1, name: 'Investigadora', stats: { attack: 20, backAttackDmg: 3.75 } },
    { cls: 2, name: 'Solucionadora', stats: { attack: 30, backAttackDmg: 3.75 } },
  ],
  uno: [
    { cls: 1, name: 'Sanguinário', stats: { attack: 20, hp: 20 } },
    { cls: 2, name: 'Sombra Sangrenta', stats: { attack: 30, hp: 30 } },
  ],
  iris: [
    { cls: 1, name: 'Pintora', stats: { specialAttack: 20, defense: 30 } },
    { cls: 2, name: 'Imaginista', stats: { specialAttack: 30, defense: 40 } },
  ],
  ereb: [
    { cls: 1, name: 'Guardião do Juramento', stats: { attack: 20, critDamage: 2.5 } },
    { cls: 2, name: 'Caminhante do Limiar', stats: { attack: 30, critDamage: 2.5 } },
  ],
};

export function formatHeroClassStatLine(statKey, value) {
  const meta = HERO_COLLECTION_STAT_META[statKey];
  if (!meta) return `${statKey} +${value}`;
  const sign = meta.negative ? '-' : '+';
  const formatted = meta.isPercent ? `${Number(value).toFixed(2)}%` : `${value}`;
  return `${meta.label} ${sign}${formatted}`;
}

export function formatHeroClassLines(entry) {
  if (!entry || !entry.stats) return [];
  return Object.entries(entry.stats).map(([k, v]) => formatHeroClassStatLine(k, v));
}

export function calculateHeroCollectionBonuses(classesMap) {
  const bonuses = {
    attack: 0,
    defense: 0,
    hp: 0,
    specialAttack: 0,
    specialDefense: 0,
    critChance: 0,
    critDamageReduction: 0,
    critDamage: 0,
    backAttackDmg: 0,
  };

  if (!classesMap || typeof classesMap !== 'object') {
    return bonuses;
  }

  for (const [charId, classList] of Object.entries(HERO_COLLECTION_CATALOG)) {
    const unlockedCount = Math.max(0, Math.floor(Number(classesMap[charId]) || 0));
    if (unlockedCount <= 0) continue;
    for (const entry of classList) {
      if (entry.cls > unlockedCount) break;
      for (const [statKey, val] of Object.entries(entry.stats)) {
        if (statKey in bonuses) {
          bonuses[statKey] += val;
        }
      }
    }
  }

  bonuses.critChance = Math.round(bonuses.critChance * 100) / 100;
  bonuses.critDamageReduction = Math.round(bonuses.critDamageReduction * 100) / 100;
  bonuses.critDamage = Math.round(bonuses.critDamage * 100) / 100;
  bonuses.backAttackDmg = Math.round(bonuses.backAttackDmg * 100) / 100;

  return bonuses;
}
