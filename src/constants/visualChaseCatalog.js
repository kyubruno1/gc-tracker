export const VISUAL_CHASE_STAT_META = {
  attack: { label: 'Ataque', short: 'ATQ', isPercent: false },
  defense: { label: 'Defesa', short: 'DEF', isPercent: false },
  hp: { label: 'Vitalidade (HP)', short: 'HP', isPercent: false },
  specialAttack: { label: 'Ataque Especial', short: 'ESP', isPercent: false },
  critChance: { label: 'Chance de Crítico', short: 'CRIT', isPercent: true },
  critDamage: { label: 'Dano Crítico', short: 'DC', isPercent: true },
  critDamageReduction: {
    label: 'Dano Crítico Recebido',
    short: 'RDC',
    isPercent: true,
    negative: true,
  },
  hpRecovery: { label: 'Recuperação de HP', short: 'RHP', isPercent: true },
  mpRecovery: { label: 'Recuperação de MP/AP', short: 'RMP', isPercent: true },
  expBonus: { label: 'Ganho Adicional de EXP', short: 'EXP', isPercent: true },
  gpBonus: { label: 'Ganho Adicional de GP', short: 'GP', isPercent: true },
  hellSpearDamage: { label: 'Dano da Lança Infernal', short: 'LI', isPercent: false },
};

export const VISUAL_CHASE_CATALOG = {
  elesis: {
    '1': { name: 'Espadachim', maxPieces: 6, statKey: 'critDamage', amount: 0.5 },
    '2': { name: 'Cavaleira', maxPieces: 6, statKey: 'defense', amount: 30 },
    '3': { name: 'Gladiadora', maxPieces: 7, statKey: 'gpBonus', amount: 0.5 },
    '4': { name: 'Justiceira', maxPieces: 7, statKey: 'specialAttack', amount: 40 },
    awk: { name: 'Despertar', maxPieces: 8, statKey: 'attack', amount: 50 },
  },
  lire: {
    '1': { name: 'Arqueira', maxPieces: 6, statKey: 'expBonus', amount: 0.5 },
    '2': { name: 'Caçadora', maxPieces: 7, statKey: 'defense', amount: 30 },
    '3': { name: 'Guardiã', maxPieces: 7, statKey: 'hp', amount: 30 },
    '4': { name: 'Nova', maxPieces: 7, statKey: 'hellSpearDamage', amount: 50 },
    awk: { name: 'Despertar', maxPieces: 7, statKey: 'critDamage', amount: 0.5 },
  },
  arme: {
    '1': { name: 'Maga', maxPieces: 6, statKey: 'hellSpearDamage', amount: 50 },
    '2': { name: 'Alquimista', maxPieces: 7, statKey: 'defense', amount: 30 },
    '3': { name: 'Feiticeira', maxPieces: 7, statKey: 'hp', amount: 30 },
    '4': { name: 'Arquimaga', maxPieces: 7, statKey: 'critDamageReduction', amount: 0.8 },
    awk: { name: 'Despertar', maxPieces: 7, statKey: 'specialAttack', amount: 40 },
  },
};

export function formatVisualChaseReward(entry) {
  if (!entry || !entry.statKey) return '';
  const meta = VISUAL_CHASE_STAT_META[entry.statKey];
  if (!meta) return '';
  const sign = meta.negative ? '-' : '+';
  const val = meta.isPercent ? `${entry.amount.toFixed(2)}%` : entry.amount;
  return `${meta.label} ${sign}${val}`;
}
