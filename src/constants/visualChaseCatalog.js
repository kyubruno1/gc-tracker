export const VISUAL_CHASE_STAT_META = {
  attack: { label: 'Ataque', isPercent: false },
  defense: { label: 'Defesa', isPercent: false },
  hp: { label: 'Vitalidade', isPercent: false },
  specialAttack: { label: 'Ataque Especial', isPercent: false },
  critChance: { label: 'Acerto Crítico', isPercent: true },
  critDamage: { label: 'Dano Crítico', isPercent: true },
  critDamageReduction: {
    label: 'Dano Crítico Recebido',
    isPercent: true,
    negative: true,
  },
  hpRecovery: { label: 'Recuperação de HP', isPercent: true },
  mpRecovery: { label: 'Recuperação de MP/AP', isPercent: true },
  expBonus: { label: 'Ganho de EXP', isPercent: true },
  gpBonus: { label: 'Ganho de GP', isPercent: true },
  hellSpearDamage: { label: 'Lança Infernal', isPercent: false },
};

export const VISUAL_CHASE_CATALOG = {
  elesis: {
    '1': { name: 'Espadachim', statKey: 'critDamage', amount: 0.5 },
    '2': { name: 'Cavaleira', statKey: 'defense', amount: 30 },
    '3': { name: 'Gladiadora', statKey: 'gpBonus', amount: 0.5 },
    '4': { name: 'Justiceira', statKey: 'specialAttack', amount: 40 },
    awk: { name: 'Despertar', statKey: 'attack', amount: 50 },
  },
  lire: {
    '1': { name: 'Arqueira', statKey: 'expBonus', amount: 0.5 },
    '2': { name: 'Caçadora', statKey: 'defense', amount: 30 },
    '3': { name: 'Guardiã', statKey: 'hp', amount: 30 },
    '4': { name: 'Nova', statKey: 'hellSpearDamage', amount: 50 },
    awk: { name: 'Despertar', statKey: 'critDamage', amount: 0.5 },
  },
  arme: {
    '1': { name: 'Maga', statKey: 'hellSpearDamage', amount: 50 },
    '2': { name: 'Alquimista', statKey: 'defense', amount: 30 },
    '3': { name: 'Feiticeira', statKey: 'hp', amount: 30 },
    '4': { name: 'Arquimaga', statKey: 'critDamageReduction', amount: 0.8 },
    awk: { name: 'Despertar', statKey: 'specialAttack', amount: 40 },
  },
  lass: {
    '1': { name: 'Ninja', statKey: 'hpRecovery', amount: 2.0 },
    '2': { name: 'Mercenário', statKey: 'defense', amount: 30 },
    '3': { name: 'Vingador', statKey: 'hp', amount: 30 },
    '4': { name: 'Retalhador', statKey: 'hellSpearDamage', amount: 50 },
    awk: { name: 'Despertar', statKey: 'attack', amount: 50 },
  },
  ryan: {
    '1': { name: 'Druida', statKey: 'attack', amount: 50 },
    '2': { name: 'Sentinela', statKey: 'mpRecovery', amount: 0.5 },
    '3': { name: 'Xamã', statKey: 'specialAttack', amount: 40 },
    '4': { name: 'Executor', statKey: 'critChance', amount: 0.3 },
    awk: { name: 'Despertar', statKey: 'critDamage', amount: 0.5 },
  },
  ronan: {
    '1': { name: 'Arcano', statKey: 'hellSpearDamage', amount: 50 },
    '2': { name: 'Draconiano', statKey: 'hpRecovery', amount: 2.0 },
    '3': { name: 'Defensor', statKey: 'hp', amount: 30 },
    '4': { name: 'Inquisidor', statKey: 'gpBonus', amount: 0.5 },
    awk: { name: 'Despertar', statKey: 'critDamage', amount: 0.5 },
  },
  amy: {
    '1': { name: 'Dançarina', statKey: 'attack', amount: 50 },
    '2': { name: 'Musa', statKey: 'expBonus', amount: 0.5 },
    '3': { name: 'Diva', statKey: 'mpRecovery', amount: 0.5 },
    '4': { name: 'Superstar', statKey: 'critDamage', amount: 0.5 },
    awk: { name: 'Despertar', statKey: 'specialAttack', amount: 40 },
  },
  jin: {
    '1': { name: 'Lutador', statKey: 'attack', amount: 50 },
    '2': { name: 'Mestre', statKey: 'specialAttack', amount: 40 },
    '3': { name: 'Monge', statKey: 'hp', amount: 30 },
    '4': { name: 'Iluminado', statKey: 'hpRecovery', amount: 2.0 },
    awk: { name: 'Despertar', statKey: 'critDamage', amount: 0.5 },
  },
  sieghart: {
    '1': { name: 'Gladiador', statKey: 'expBonus', amount: 0.5 },
    '2': { name: 'Comandante', statKey: 'defense', amount: 30 },
    '3': { name: 'General', statKey: 'gpBonus', amount: 0.5 },
    '4': { name: 'Avatar', statKey: 'critDamageReduction', amount: 0.8 },
    awk: { name: 'Despertar', statKey: 'attack', amount: 50 },
  },
  mari: {
    '1': { name: 'Tecnomaga', statKey: 'hellSpearDamage', amount: 50 },
    '2': { name: 'Duelista', statKey: 'critDamageReduction', amount: 0.8 },
    '3': { name: 'Polaris', statKey: 'hp', amount: 30 },
    '4': { name: 'La Geas', statKey: 'gpBonus', amount: 0.5 },
    awk: { name: 'Despertar', statKey: 'specialAttack', amount: 40 },
  },
  dio: {
    '1': { name: 'Profano', statKey: 'hpRecovery', amount: 2.0 },
    '2': { name: 'Drakar', statKey: 'gpBonus', amount: 0.5 },
    '3': { name: 'Leviatã', statKey: 'hp', amount: 30 },
    '4': { name: 'Asmodeus', statKey: 'mpRecovery', amount: 0.5 },
    awk: { name: 'Despertar', statKey: 'attack', amount: 50 },
  },
  zero: {
    '1': { name: 'Andarilho', statKey: 'attack', amount: 50 },
    '2': { name: 'Peregrino', statKey: 'critChance', amount: 0.3 },
    '3': { name: 'Errante', statKey: 'hp', amount: 30 },
    '4': { name: 'Insurgente', statKey: 'critDamageReduction', amount: 0.8 },
    awk: { name: 'Despertar', statKey: 'critDamage', amount: 0.5 },
  },
  rey: {
    '1': { name: 'Invocadora', statKey: 'attack', amount: 50 },
    '2': { name: 'Encantrix', statKey: 'mpRecovery', amount: 0.5 },
    '3': { name: 'Princesa de Elyos', statKey: 'defense', amount: 30 },
    '4': { name: 'Imperatriz das Trevas', statKey: 'expBonus', amount: 0.5 },
    awk: { name: 'Despertar', statKey: 'specialAttack', amount: 40 },
  },
  lupus: {
    '1': { name: 'Caçador de Recompensas', statKey: 'specialAttack', amount: 40 },
    awk: { name: 'Despertar', statKey: 'attack', amount: 50 },
  },
  lin: {
    '1': { name: 'Sacerdotisa', statKey: 'attack', amount: 50 },
    '2': { name: 'Despertada', statKey: 'defense', amount: 30 },
    '3': { name: 'Caótica', statKey: 'critDamage', amount: 0.5 },
    '4': { name: 'Escolhida', statKey: 'expBonus', amount: 0.5 },
    awk: { name: 'Despertar', statKey: 'critDamage', amount: 0.5 },
  },
  azin: {
    '1': { name: 'Guerreiro', statKey: 'critDamage', amount: 0.5 },
    '2': { name: 'Ryujin', statKey: 'critChance', amount: 0.3 },
    awk: { name: 'Despertar', statKey: 'specialAttack', amount: 40 },
  },
  holy: {
    '1': { name: 'Paladina', statKey: 'critChance', amount: 0.3 },
    '2': { name: 'Templária', statKey: 'attack', amount: 50 },
    awk: { name: 'Despertar', statKey: 'specialAttack', amount: 40 },
  },
  edel: {
    '1': { name: 'Capitã', statKey: 'mpRecovery', amount: 0.5 },
    '2': { name: 'Major', statKey: 'critDamageReduction', amount: 0.8 },
    awk: { name: 'Despertar', statKey: 'critDamage', amount: 0.5 },
  },
  veigas: {
    '1': { name: 'Destruidor', statKey: 'hpRecovery', amount: 2.0 },
    awk: { name: 'Despertar', statKey: 'critDamage', amount: 0.5 },
  },
  decane: {
    '1': { name: 'Bruxa do Caos', statKey: 'mpRecovery', amount: 0.5 },
    '2': { name: 'Bruxa Lunática', statKey: 'critChance', amount: 0.3 },
    awk: { name: 'Despertar', statKey: 'specialAttack', amount: 40 },
  },
  ai: {
    '1': { name: 'Operadora', statKey: 'attack', amount: 50 },
    '2': { name: 'Supervisora', statKey: 'expBonus', amount: 0.5 },
    awk: { name: 'Despertar', statKey: 'specialAttack', amount: 40 },
  },
  kallia: {
    '1': { name: 'Investigadora', statKey: 'critDamage', amount: 0.5 },
    '2': { name: 'Solucionadora', statKey: 'specialAttack', amount: 40 },
    awk: { name: 'Despertar', statKey: 'attack', amount: 50 },
  },
  uno: {
    '1': { name: 'Sanguinário', statKey: 'attack', amount: 50 },
    '2': { name: 'Sombra Sangrenta', statKey: 'hp', amount: 30 },
    awk: { name: 'Despertar', statKey: 'specialAttack', amount: 40 },
  },
  iris: {
    '1': { name: 'Pintora', statKey: 'specialAttack', amount: 40 },
    '2': { name: 'Imaginista', statKey: 'specialAttack', amount: 40 },
    awk: { name: 'Despertar', statKey: 'attack', amount: 50 },
  },
  ereb: {
    '1': { name: 'Guardião do Juramento', statKey: 'expBonus', amount: 0.5 },
    '2': { name: 'Caminhante do Limiar', statKey: 'mpRecovery', amount: 0.5 },
    awk: { name: 'Despertar', statKey: 'specialAttack', amount: 40 },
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
