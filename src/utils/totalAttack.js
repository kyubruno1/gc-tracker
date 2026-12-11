/**
 * Cálculo de Ataque Total (Total Attack) do Grand Chase Classic.
 * Baseado em https://github.com/TheAresius/Total-Attack-BR (TA.js).
 *
 * Convenção de entrada nos stats:
 * - Valores absolutos: attack, defense, hp, specialAttack, specialDefense, hellSpearDamage
 * - Valores percentuais (ex.: 48.41 representa 48,41%): critChance, critDamage,
 *   backAttackDmg, hpRecovery, mpRecovery, allSkillDmg, bossDmg, polarize,
 *   normalSkillDmg, awakeningSkillDmg, mp1Dmg..mp4Dmg, mpCost, mp1Cost..mp4Cost,
 *   generalCD, mp1CD..mp4CD, hellSpearChance, critDamageReduction
 */

export const TA_WEIGHTS = {
  atk: 0.01197666,
  def: 0.00068,
  hp: 0.00084,
  spa: 0.00651422,
  spDef: 0.000176,
  backAttackDmg: 135.00022,
  hpRecovery: 0.08,
  mpRecovery: 41.89112,
  character_MP: 1,
  character_AP: 1.4,
  allSkillDmg: 56.2176,
  bossDmg: 38.25,
  polarize: 40.53,
  normalSkillDmg: 135.00022 * (8 / 25),
  awkSkillDmg: 135.00022 * (8 / 25),
  mp1Dmg: 56.2176 * 0.6,
  mp2Dmg: 56.2176 * 0.6,
  mp3Dmg: 56.2176 * 0.6,
  mp4Dmg: 56.2176 * (3 / 7),
  mpCost: 12.992412,
  mp1Cost: 12.992412 * 0.6,
  mp2Cost: 12.992412 * 0.6,
  mp3Cost: 12.992412 * 0.6,
  mp4Cost: 12.992412 * (3 / 7),
  generalCD: 16.9902,
  mp1CD: 16.9902 * 0.6,
  mp2CD: 16.9902 * 0.6,
  mp3CD: 16.9902 * 0.6,
  mp4CD: 16.9902 * (3 / 7),
  hellSpearChance: 20.2489,
  hellSpearDmg: 0.00027,
  critDmgRed: 0.84,
};

export const TA_K1 = 130;
export const TA_K2 = 0.55;

/**
 * Normaliza a taxa de crítico (em decimal: 1.0 = 100%).
 * - 0% a 100%: peso 1.0
 * - 100% a 120%: peso 0.6
 * - Acima de 120%: ignorado (peso 0)
 */
export function normalizeCritRate(critDecimal) {
  const safeCrit = Math.max(0, Number(critDecimal) || 0);
  if (safeCrit <= 1.0) {
    return safeCrit;
  }
  if (safeCrit <= 1.2) {
    return 1 + (safeCrit - 1.0) * 0.6;
  }
  return 1 + 0.2 * 0.6;
}

/**
 * Calcula o Ataque Total exato a partir do objeto de atributos do personagem.
 * @param {object} stats - Atributos agregados (percentuais em escala 0–100+, ex.: 48.41 para 48,41%).
 * @param {'MP' | 'AP'} characterType - Tipo de recurso do personagem ('MP' ou 'AP').
 */
export function calculateTotalAttack(stats = {}, characterType = 'MP') {
  const num = (v) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };
  const pct = (v) => num(v) / 100;

  const atk = num(stats.attack);
  const def = num(stats.defense);
  const hp = num(stats.hp);
  const spa = num(stats.specialAttack);
  const spDef = num(stats.specialDefense);
  const critChance = pct(stats.critChance);
  const critDamage = pct(stats.critDamage);
  const backAttackDmg = pct(stats.backAttackDmg);
  const hpRecovery = pct(stats.hpRecovery);
  const mpRecovery = pct(stats.mpRecovery);
  const allSkillDmg = pct(stats.allSkillDmg);
  const bossDmg = pct(stats.bossDmg);
  const polarize = pct(stats.polarize);
  const normalSkillDmg = pct(stats.normalSkillDmg);
  const awakeningSkillDmg = pct(stats.awakeningSkillDmg);
  const mp1Dmg = pct(stats.mp1Dmg);
  const mp2Dmg = pct(stats.mp2Dmg);
  const mp3Dmg = pct(stats.mp3Dmg);
  const mp4Dmg = pct(stats.mp4Dmg);
  const mpCost = pct(stats.mpCostReduction ?? stats.mpCost);
  const mp1Cost = pct(stats.mp1Cost);
  const mp2Cost = pct(stats.mp2Cost);
  const mp3Cost = pct(stats.mp3Cost);
  const mp4Cost = pct(stats.mp4Cost);
  const generalCD = pct(stats.generalCD);
  const mp1CD = pct(stats.mp1CD);
  const mp2CD = pct(stats.mp2CD);
  const mp3CD = pct(stats.mp3CD);
  const mp4CD = pct(stats.mp4CD);
  const hellSpearDmg = num(stats.hellSpearDamage);
  const hellSpearChance = pct(stats.hellSpearChance);
  const critDmgRed = pct(stats.critDamageReduction);

  const critFixed = 67.5 * normalizeCritRate(critChance);

  const offensive =
    atk * TA_WEIGHTS.atk +
    spa * TA_WEIGHTS.spa +
    critDamage * critFixed +
    backAttackDmg * TA_WEIGHTS.backAttackDmg +
    allSkillDmg * TA_WEIGHTS.allSkillDmg +
    bossDmg * TA_WEIGHTS.bossDmg +
    polarize * TA_WEIGHTS.polarize +
    normalSkillDmg * TA_WEIGHTS.normalSkillDmg +
    awakeningSkillDmg * TA_WEIGHTS.awkSkillDmg +
    mp1Dmg * TA_WEIGHTS.mp1Dmg +
    mp2Dmg * TA_WEIGHTS.mp2Dmg +
    mp3Dmg * TA_WEIGHTS.mp3Dmg +
    mp4Dmg * TA_WEIGHTS.mp4Dmg +
    hellSpearChance * TA_WEIGHTS.hellSpearChance +
    hellSpearDmg * TA_WEIGHTS.hellSpearDmg;

  const defensive =
    def * TA_WEIGHTS.def +
    hp * TA_WEIGHTS.hp +
    critDmgRed * TA_WEIGHTS.critDmgRed +
    spDef * TA_WEIGHTS.spDef +
    hpRecovery * TA_WEIGHTS.hpRecovery;

  const mpCustomWeight =
    characterType === 'AP' ? TA_WEIGHTS.character_AP : TA_WEIGHTS.character_MP;

  const support =
    mpRecovery * TA_WEIGHTS.mpRecovery * mpCustomWeight +
    mpCost * TA_WEIGHTS.mpCost +
    mp1Cost * TA_WEIGHTS.mp1Cost +
    mp2Cost * TA_WEIGHTS.mp2Cost +
    mp3Cost * TA_WEIGHTS.mp3Cost +
    mp4Cost * TA_WEIGHTS.mp4Cost +
    generalCD * TA_WEIGHTS.generalCD +
    mp1CD * TA_WEIGHTS.mp1CD +
    mp2CD * TA_WEIGHTS.mp2CD +
    mp3CD * TA_WEIGHTS.mp3CD +
    mp4CD * TA_WEIGHTS.mp4CD;

  const offensiveFix = TA_K1 + offensive * TA_K2;
  const rawTotalAttack = (offensive + defensive + support) * offensiveFix;
  const totalAttack = Math.floor(rawTotalAttack);
  const errorMargin = Math.floor(rawTotalAttack * 3e-4);

  return {
    totalAttack,
    errorMargin,
    offensive,
    defensive,
    support,
  };
}
