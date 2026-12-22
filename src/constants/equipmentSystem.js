export const EQUIPMENT_RARITIES = {
  normal: {
    id: 'normal',
    label: 'Normal',
    cardSlots: 0,
    propertySlots: 1,
    maxStoneLevel: 17,
    borderClass: 'border-zinc-400/75',
    bgClass: 'from-zinc-600/30 via-slate-800/55 to-slate-950/90',
    badgeClass: 'bg-zinc-500/20 text-zinc-200 border-zinc-400/50',
    textClass: 'text-zinc-200',
    glowHex: '#a1a1aa',
  },
  raro: {
    id: 'raro',
    label: 'Raro',
    cardSlots: 1,
    propertySlots: 2,
    maxStoneLevel: 17,
    borderClass: 'border-sky-400/85',
    bgClass: 'from-sky-600/35 via-blue-900/55 to-slate-950/90',
    badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/55',
    textClass: 'text-sky-300',
    glowHex: '#38bdf8',
  },
  epico: {
    id: 'epico',
    label: 'Épico',
    cardSlots: 2,
    propertySlots: 3,
    maxStoneLevel: 17,
    borderClass: 'border-amber-400/85',
    bgClass: 'from-amber-500/35 via-yellow-900/55 to-slate-950/90',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/55',
    textClass: 'text-amber-300',
    glowHex: '#f59e0b',
  },
  lendario: {
    id: 'lendario',
    label: 'Lendário',
    cardSlots: 3,
    propertySlots: 4,
    maxStoneLevel: 17,
    borderClass: 'border-purple-400/85',
    bgClass: 'from-purple-600/35 via-fuchsia-950/55 to-slate-950/90',
    badgeClass: 'bg-purple-500/20 text-purple-200 border-purple-400/55',
    textClass: 'text-purple-300',
    glowHex: '#c084fc',
  },
  ancestral: {
    id: 'ancestral',
    label: 'Ancestral',
    cardSlots: 4,
    propertySlots: 5,
    maxStoneLevel: 18,
    borderClass: 'border-rose-500/90',
    bgClass: 'from-rose-600/35 via-red-950/60 to-slate-950/90',
    badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-500/60',
    textClass: 'text-rose-400',
    glowHex: '#f43f5e',
  },
};

export const EQUIPMENT_RARITY_LIST = [
  EQUIPMENT_RARITIES.raro,
  EQUIPMENT_RARITIES.epico,
  EQUIPMENT_RARITIES.lendario,
  EQUIPMENT_RARITIES.ancestral,
];

export const FORTIFIABLE_SLOT_KEYS = ['elmo', 'cota', 'calca', 'luva', 'bota', 'capa', 'arma'];

export function canSlotHaveStoneAndCards(slotKey) {
  return FORTIFIABLE_SLOT_KEYS.includes(slotKey);
}

export function canItemEditProperties(slotKey, item) {
  if (!item) return false;
  if (item.fixedProperties || item.noProperties) return false;
  if (slotKey === 'colar' || slotKey === 'tornozeleira') return false;
  return true;
}

/**
 * Tabela oficial KOG (ItemRateTable?tableUID=510) — "Mudanças de atributo de acordo com Nível de Fortificação"
 * Valores acumulados de +0 até +18 por slot.
 */
export const FORTIFICATION_SLOT_STAT = {
  elmo: {
    statKey: 'defense',
    statLabel: 'Defesa',
    totals: [0, 130, 133, 138, 144, 152, 163, 176, 191, 210, 232, 256, 283, 312, 343, 373, 404, 433, 460],
  },
  cota: {
    statKey: 'defense',
    statLabel: 'Defesa',
    totals: [0, 152, 156, 161, 168, 178, 190, 205, 223, 245, 270, 299, 330, 364, 400, 436, 471, 505, 536],
  },
  calca: {
    statKey: 'defense',
    statLabel: 'Defesa',
    totals: [0, 152, 156, 161, 168, 178, 190, 205, 223, 245, 270, 299, 330, 364, 400, 436, 471, 505, 536],
  },
  capa: {
    statKey: 'hp',
    statLabel: 'Vitalidade (HP)',
    totals: [0, 11, 15, 20, 27, 36, 47, 62, 79, 100, 124, 151, 181, 214, 247, 281, 315, 347, 377],
  },
  bota: {
    statKey: 'hp',
    statLabel: 'Vitalidade (HP)',
    totals: [0, 11, 15, 20, 27, 36, 47, 62, 79, 100, 124, 151, 181, 214, 247, 281, 315, 347, 377],
  },
  luva: {
    statKey: 'attack',
    statLabel: 'Ataque',
    totals: [0, 21, 29, 39, 52, 70, 92, 120, 155, 195, 242, 295, 354, 417, 482, 549, 614, 677, 736],
  },
  arma: {
    statKey: 'attack',
    statLabel: 'Ataque',
    totals: [0, 50, 67, 91, 122, 163, 216, 281, 361, 455, 565, 689, 825, 972, 1125, 1281, 1434, 1580, 1717],
  },
};

/**
 * Propriedades oficiais de Pedra de Fortificação Épica (limitada a 1 por equipamento)
 * Fonte: KOG ItemRateTable?tableUID=510 ("Chances de Pedra de Fortificação")
 */
export const FORTIFICATION_STONE_PROPERTIES = {
  standard: {
    elmo: [
      { id: 'std_elmo_succ_20', label: 'Aumento de Chance de Sucesso de Fortificação +20%', statKey: null, value: 20 },
      { id: 'std_elmo_succ_10', label: 'Aumento de Chance de Sucesso de Fortificação +10%', statKey: null, value: 10 },
      { id: 'std_elmo_prot_20', label: 'Chance de Proteção de Destruição +20%', statKey: null, value: 20 },
      { id: 'std_elmo_prot_10', label: 'Chance de Proteção de Destruição +10%', statKey: null, value: 10 },
    ],
    cota: [
      { id: 'std_cota_cdr_20', label: 'Dano Crítico Recebido -20%', statKey: 'critDamageReduction', value: 20 },
      { id: 'std_cota_cdr_15', label: 'Dano Crítico Recebido -15%', statKey: 'critDamageReduction', value: 15 },
      { id: 'std_cota_sa_20', label: 'Super Armadura no Fatal (20)', statKey: null, value: 20 },
    ],
    calca: [
      { id: 'std_calca_grab_20', label: 'Dano Recebido de Agarrão -20%', statKey: null, value: 20 },
      { id: 'std_calca_grab_15', label: 'Dano Recebido de Agarrão -15%', statKey: null, value: 15 },
      { id: 'std_calca_mpf_20', label: 'Recuperação de MP/AP no Fatal +20%', statKey: null, value: 20 },
      { id: 'std_calca_mpf_15', label: 'Recuperação de MP/AP no Fatal +15%', statKey: null, value: 15 },
    ],
    luva: [
      { id: 'std_luva_pet_10', label: 'Taxa de Recuperação de MP da Mascote +10%', statKey: 'petMpRecovery', value: 10 },
      { id: 'std_luva_pet_7', label: 'Taxa de Recuperação de MP da Mascote +7%', statKey: 'petMpRecovery', value: 7 },
      { id: 'std_luva_dmgf_20', label: 'Dano no Fatal +20%', statKey: null, value: 20 },
      { id: 'std_luva_dmgf_15', label: 'Dano no Fatal +15%', statKey: null, value: 15 },
    ],
    bota: [
      { id: 'std_bota_spd_10', label: 'Aumento de Velocidade de Movimento +10%', statKey: 'moveSpeed', value: 10 },
      { id: 'std_bota_spd_7', label: 'Aumento de Velocidade de Movimento +7%', statKey: 'moveSpeed', value: 7 },
      { id: 'std_bota_spdf_13', label: 'Aumento de Velocidade de Movimento no Fatal +13%', statKey: null, value: 13 },
    ],
    capa: [
      { id: 'std_capa_pot_20', label: 'Aumento de Efeito de Poção de Recuperação +20%', statKey: null, value: 20 },
      { id: 'std_capa_pot_10', label: 'Aumento de Efeito de Poção de Recuperação +10%', statKey: null, value: 10 },
      { id: 'std_capa_potf_100', label: 'Aumento de Efeito de Poção de Recuperação no Fatal +100%', statKey: null, value: 100 },
      { id: 'std_capa_potf_50', label: 'Aumento de Efeito de Poção de Recuperação no Fatal +50%', statKey: null, value: 50 },
    ],
    arma: [
      { id: 'std_arma_cd_10', label: 'Dano Crítico +10.00%', statKey: 'critDamage', value: 10 },
      { id: 'std_arma_cd_7', label: 'Dano Crítico +7.00%', statKey: 'critDamage', value: 7 },
      { id: 'std_arma_cdf_20', label: 'Aumento de Dano Crítico no Fatal +20%', statKey: null, value: 20 },
      { id: 'std_arma_cdf_15', label: 'Aumento de Dano Crítico no Fatal +15%', statKey: null, value: 15 },
    ],
  },
  ancestral: {
    elmo: [
      { id: 'anc_elmo_atk_600', label: 'Ataque +600', statKey: 'attack', value: 600 },
      { id: 'anc_elmo_atk_300', label: 'Ataque +300', statKey: 'attack', value: 300 },
      { id: 'anc_elmo_cdr_20', label: 'Dano Crítico Recebido -20%', statKey: 'critDamageReduction', value: 20 },
      { id: 'anc_elmo_cdr_15', label: 'Dano Crítico Recebido -15%', statKey: 'critDamageReduction', value: 15 },
    ],
    cota: [
      { id: 'anc_cota_satk_800', label: 'Ataque Especial +800', statKey: 'specialAttack', value: 800 },
      { id: 'anc_cota_satk_400', label: 'Ataque Especial +400', statKey: 'specialAttack', value: 400 },
      { id: 'anc_cota_sa_20', label: 'Super Armadura no Fatal (20)', statKey: null, value: 20 },
    ],
    calca: [
      { id: 'anc_calca_mp_10', label: 'Recuperação de MP/AP +10.00%', statKey: 'mpRecovery', value: 10 },
      { id: 'anc_calca_mp_7', label: 'Recuperação de MP/AP +7.00%', statKey: 'mpRecovery', value: 7 },
      { id: 'anc_calca_mpf_20', label: 'Recuperação de MP/AP no Fatal +20%', statKey: null, value: 20 },
      { id: 'anc_calca_mpf_15', label: 'Recuperação de MP/AP no Fatal +15%', statKey: null, value: 15 },
    ],
    luva: [
      { id: 'anc_luva_pet_10', label: 'Taxa de Recuperação de MP da Mascote +10%', statKey: 'petMpRecovery', value: 10 },
      { id: 'anc_luva_pet_7', label: 'Taxa de Recuperação de MP da Mascote +7%', statKey: 'petMpRecovery', value: 7 },
      { id: 'anc_luva_dmgf_20', label: 'Dano no Fatal +20%', statKey: null, value: 20 },
      { id: 'anc_luva_dmgf_15', label: 'Dano no Fatal +15%', statKey: null, value: 15 },
    ],
    bota: [
      { id: 'anc_bota_satk_800', label: 'Ataque Especial +800', statKey: 'specialAttack', value: 800 },
      { id: 'anc_bota_satk_400', label: 'Ataque Especial +400', statKey: 'specialAttack', value: 400 },
      { id: 'anc_bota_sa_20', label: 'Super Armadura no Fatal (20)', statKey: null, value: 20 },
    ],
    capa: [
      { id: 'anc_capa_atk_600', label: 'Ataque +600', statKey: 'attack', value: 600 },
      { id: 'anc_capa_atk_300', label: 'Ataque +300', statKey: 'attack', value: 300 },
      { id: 'anc_capa_cdr_20', label: 'Dano Crítico Recebido -20%', statKey: 'critDamageReduction', value: 20 },
      { id: 'anc_capa_cdr_15', label: 'Dano Crítico Recebido -15%', statKey: 'critDamageReduction', value: 15 },
    ],
    arma: [
      { id: 'anc_arma_cd_10', label: 'Dano Crítico +10.00%', statKey: 'critDamage', value: 10 },
      { id: 'anc_arma_cd_7', label: 'Dano Crítico +7.00%', statKey: 'critDamage', value: 7 },
      { id: 'anc_arma_cdf_20', label: 'Aumento de Dano Crítico no Fatal +20%', statKey: null, value: 20 },
      { id: 'anc_arma_cdf_15', label: 'Aumento de Dano Crítico no Fatal +15%', statKey: null, value: 15 },
    ],
  },
};

export function getStonePropertyPool(slotKey, rarityId) {
  const poolGroup =
    rarityId === 'ancestral'
      ? FORTIFICATION_STONE_PROPERTIES.ancestral
      : FORTIFICATION_STONE_PROPERTIES.standard;
  return poolGroup[slotKey] || [];
}

export function findStonePropertyById(slotKey, rarityId, propId) {
  if (!propId) return null;
  const pool = getStonePropertyPool(slotKey, rarityId);
  return pool.find((p) => p.id === propId) || null;
}

const BIS_PRIORITY = ['critDamage', 'critChance', 'attack', 'specialAttack', 'backAttackDmg', 'mpRecovery'];
export const ROLL_LABELS = { min: 'Mínimo', mid: 'Médio', max: 'Máximo' };
export const DEFAULT_EQUIPMENT_PREFS = {
  priority: BIS_PRIORITY,
  roll: 'max',
  bisColor: '#fde047',
  completeColor: '#7dd3fc',
  critLimit: 120,
};

export function equipmentPreferences(raw) {
  const defaults = DEFAULT_EQUIPMENT_PREFS;
  const keys = Array.isArray(raw?.priority) ? raw.priority.filter(key =>
    typeof key === 'string' && Object.hasOwn(EQUIPMENT_PROPERTY_MAP, key)) : [];
  const color = key => typeof raw?.[key] === 'string' && /^#[0-9a-f]{6}$/i.test(raw[key]) ? raw[key] : defaults[key];
  const priority = [...new Set([...keys, ...BIS_PRIORITY])];
  const mp = priority.indexOf('mpRecovery');
  const back = priority.indexOf('backAttackDmg');
  if (mp < back) [priority[mp], priority[back]] = [priority[back], priority[mp]];
  return {
    priority,
    roll: typeof raw?.roll === 'string' && Object.hasOwn(ROLL_LABELS, raw.roll) ? raw.roll : defaults.roll,
    bisColor: color('bisColor'),
    completeColor: color('completeColor'),
    critLimit: Number.isFinite(raw?.critLimit) && raw.critLimit > 0 ? Math.min(raw.critLimit, 120) : defaults.critLimit,
  };
}

export function ancestralValue(key, slotKey, roll) {
  const def = EQUIPMENT_PROPERTY_MAP[key];
  const accessory = key === 'backAttackDmg' && VOID_ACCESSORY_SLOTS.has(slotKey);
  const min = accessory ? 0.51 : def.ancestralMin;
  const max = accessory ? 2.5 : def.ancestralMax;
  if (roll === 'min') return min;
  if (roll === 'mid') {
    const scale = def.isPercent ? 100 : 1;
    return Math.round((Math.round(min * scale) + Math.round(max * scale)) / 2) / scale;
  }
  return max;
}

export function getBisProperties(item, slotKey, prefs = DEFAULT_EQUIPMENT_PREFS) {
  if (!canItemEditProperties(slotKey, item)) return [];
  const rarity = inferEquipmentRarity(item);
  const slots = getEquipmentRarityMeta(rarity).propertySlots;
  const allowed = new Set(getAllowedPropertiesForItem(item).map(def => def.key));
  const level = inferEquipmentLevel(item, slotKey);
  return prefs.priority.filter(key => allowed.has(key)).slice(0, slots).map(key => ({
    key,
    value: rarity === 'ancestral' ? ancestralValue(key, slotKey, prefs.roll)
      : getStandardPropertyDefault(key, level, item),
  }));
}

export function applyBisProperties(equipment, prefs) {
  const next = { ...equipment };
  for (const [slotKey, item] of Object.entries(next)) {
    const properties = getBisProperties(item, slotKey, prefs);
    if (properties.length) next[slotKey] = { ...item, properties };
  }
  return next;
}

export function getPerfectPropertyVariant(item, slotKey, prefs) {
  const properties = item?.properties;
  const slots = getEquipmentRarityMeta(inferEquipmentRarity(item)).propertySlots;
  if (!Array.isArray(properties) || properties.length !== slots) return null;
  const keys = new Set(properties.map((prop) => prop?.key).filter(Boolean));
  if (keys.size !== slots) return null;
  const bis = getBisProperties(item, slotKey, prefs);
  if (bis.length === slots && bis.every(prop => keys.has(prop.key))) return 'bis';
  return slots === 5 ? 'complete' : null;
}

/**
 * Propriedades de Equipamento (com ranges exatos do Ancestral/Void extraídos da tela Mudança de Atributo)
 */
export const EQUIPMENT_PROPERTY_DEFS = [
  { key: 'attack', label: 'Ataque', isPercent: false, step: 1, recommended: true, ancestralMin: 361, ancestralMax: 560, defaultStandard: 458 },
  { key: 'mpRecovery', label: 'Recuperação de MP/AP', isPercent: true, step: 0.01, recommended: true, ancestralMin: 4.02, ancestralMax: 8.0, defaultStandard: 6.41 },
  { key: 'specialAttack', label: 'Ataque Especial', isPercent: false, step: 1, recommended: true, ancestralMin: 602, ancestralMax: 1000, defaultStandard: 778 },
  { key: 'critChance', label: 'Acerto Crítico', isPercent: true, step: 0.01, recommended: true, ancestralMin: 1.61, ancestralMax: 3.6, defaultStandard: 2.98 },
  { key: 'critDamage', label: 'Dano Crítico', isPercent: true, step: 0.01, recommended: true, ancestralMin: 16.08, ancestralMax: 32.0, defaultStandard: 26.55 },
  { key: 'backAttackDmg', label: 'Dano de Ataque pelas Costas', isPercent: true, step: 0.01, recommended: true, ancestralMin: 1.02, ancestralMax: 5.0, defaultStandard: 3.0 },
  { key: 'defense', label: 'Defesa', isPercent: false, step: 1, recommended: false, ancestralMin: 131, ancestralMax: 330, defaultStandard: 259 },
  { key: 'hp', label: 'Vitalidade (HP)', isPercent: false, step: 1, recommended: false, ancestralMin: 131, ancestralMax: 330, defaultStandard: 259 },
  { key: 'hpRecovery', label: 'Recuperação de HP', isPercent: true, step: 0.01, recommended: false, ancestralMin: 10.05, ancestralMax: 20.0, defaultStandard: 14.5 },
  { key: 'gpBonus', label: 'Ganho de GP', isPercent: true, step: 0.01, recommended: false, ancestralMin: 0.19, ancestralMax: 2.18, defaultStandard: 0.31 },
  { key: 'specialDefense', label: 'Defesa Especial', isPercent: false, step: 1, recommended: false, ancestralMin: 202, ancestralMax: 600, defaultStandard: 470 },
  { key: 'contaminationResist', label: 'Resistência a Contaminação', isPercent: true, step: 0.01, recommended: false, ancestralMin: 1.1, ancestralMax: 3.09, defaultStandard: 2.1 },
  { key: 'expBonus', label: 'Ganho de EXP', isPercent: true, step: 0.01, recommended: false, ancestralMin: 0.1, ancestralMax: 2.09, defaultStandard: 1.5 },
  { key: 'hellSpearChance', label: 'Chance de Lança Infernal', isPercent: true, step: 0.01, recommended: false, ancestralMin: 0.02, ancestralMax: 4.0, defaultStandard: 2.0 },
  { key: 'hellSpearDamage', label: 'Dano da Lança Infernal', isPercent: false, step: 1, recommended: false, ancestralMin: 15, ancestralMax: 3000, defaultStandard: 1200 },
];

export const EQUIPMENT_PROPERTY_MAP = Object.fromEntries(
  EQUIPMENT_PROPERTY_DEFS.map((p) => [p.key, p])
);

/**
 * Valores fixos oficiais de propriedades padrão por nível do equipamento (LV 80 / LV 82 / LV 83 / LV 85).
 */
export const EQUIPMENT_PROPERTY_BY_LEVEL = {
  80: {
    attack: 431,
    mpRecovery: 6.03,
    specialAttack: 732,
    critChance: 2.8,
    critDamage: 24.98,
    defense: 231,
    hp: 231,
    hpRecovery: 13.5,
    gpBonus: 0.3,
    specialDefense: 431,
  },
  82: {
    attack: 442,
    mpRecovery: 6.18,
    specialAttack: 751,
    critChance: 2.87,
    critDamage: 25.61,
    defense: 248,
    hp: 248,
    specialDefense: 455,
  },
  83: {
    attack: 447,
    mpRecovery: 6.26,
    specialAttack: 760,
    critChance: 2.91,
    critDamage: 25.92,
    defense: 248,
    hp: 248,
    hpRecovery: 14.0,
    gpBonus: 0.3,
    specialDefense: 455,
  },
};

export const EQUIPMENT_PACKAGE_ALLOWED_PROPERTIES = {
  guardioes: [
    'attack',
    'mpRecovery',
    'specialAttack',
    'critChance',
    'critDamage',
    'contaminationResist',
  ],
  fenix: [
    'attack',
    'mpRecovery',
    'specialAttack',
    'critChance',
    'critDamage',
    'defense',
    'hp',
    'hpRecovery',
    'gpBonus',
    'specialDefense',
  ],
  dragao_ferro: [
    'attack',
    'mpRecovery',
    'specialAttack',
    'critChance',
    'critDamage',
    'defense',
    'hp',
    'hpRecovery',
    'gpBonus',
    'specialDefense',
  ],
  tid: [
    'attack',
    'mpRecovery',
    'specialAttack',
    'critChance',
    'critDamage',
    'defense',
    'hp',
    'hpRecovery',
    'gpBonus',
    'specialDefense',
    'contaminationResist',
  ],
};

export const ITEM_PROPERTY_VALUES_BY_ID = {
  eq_anel_harkyon: {
    attack: 350,
    mpRecovery: 4.9,
    specialAttack: 595,
    critChance: 2.28,
    critDamage: 20.3,
    defense: 176,
    hp: 176,
  },
  eq_anel_dimensao_brilhante_i: {
    attack: 490,
    mpRecovery: 5.0,
    specialAttack: 605,
    critChance: 2.13,
    critDamage: 20.8,
    defense: 486,
    hp: 216,
  },
  eq_anel_dimensao_brilhante_iii: {
    attack: 610,
    mpRecovery: 6.2,
    specialAttack: 725,
    critChance: 3.33,
    critDamage: 26.8,
    defense: 606,
    hp: 336,
    hpRecovery: 21.0,
    gpBonus: 0.4,
    specialDefense: 600,
  },
  eq_anel_infinito_esmaecido_i: {
    attack: 500,
    mpRecovery: 5.1,
    specialAttack: 615,
    critChance: 2.48,
    critDamage: 21.3,
    defense: 496,
    hp: 226,
  },
  eq_anel_infinito_esmaecido_ii: {
    attack: 560,
    mpRecovery: 5.7,
    specialAttack: 675,
    critChance: 3.08,
    critDamage: 24.3,
    defense: 556,
    hp: 286,
    hpRecovery: 18.5,
    gpBonus: 0.35,
    specialDefense: 550,
  },
  eq_anel_infinito_esmaecido_iii: {
    attack: 620,
    mpRecovery: 6.3,
    specialAttack: 735,
    critChance: 3.68,
    critDamage: 27.3,
    defense: 616,
    hp: 346,
    hpRecovery: 21.5,
    gpBonus: 0.41,
    specialDefense: 610,
  },
  eq_anel_infinito_forjado_i: {
    attack: 520,
    mpRecovery: 5.3,
    specialAttack: 635,
    critChance: 2.68,
    critDamage: 22.3,
    defense: 516,
    hp: 246,
  },
  eq_anel_infinito_forjado_ii: {
    attack: 580,
    mpRecovery: 5.9,
    specialAttack: 695,
    critChance: 3.28,
    critDamage: 25.3,
    defense: 576,
    hp: 306,
    hpRecovery: 19.5,
    gpBonus: 0.37,
    specialDefense: 570,
  },
  eq_anel_infinito_forjado_iii: {
    attack: 640,
    mpRecovery: 6.5,
    specialAttack: 755,
    critChance: 3.88,
    critDamage: 28.3,
    defense: 636,
    hp: 366,
    hpRecovery: 22.5,
    gpBonus: 0.43,
    specialDefense: 630,
  },
  eq_anel_infinito_brilhante_i: {
    attack: 540,
    mpRecovery: 5.5,
    specialAttack: 655,
    critChance: 2.88,
    critDamage: 23.3,
    defense: 536,
    hp: 266,
  },
  eq_anel_infinito_brilhante_ii: {
    attack: 600,
    mpRecovery: 6.1,
    specialAttack: 715,
    critChance: 3.48,
    critDamage: 26.3,
    defense: 596,
    hp: 326,
    hpRecovery: 20.5,
    gpBonus: 0.39,
    specialDefense: 590,
  },
  eq_anel_infinito_brilhante_iii: {
    attack: 660,
    mpRecovery: 6.7,
    specialAttack: 775,
    critChance: 4.08,
    critDamage: 29.3,
    defense: 656,
    hp: 386,
    hpRecovery: 23.5,
    gpBonus: 0.45,
    specialDefense: 650,
  },
  eq_anel_promessa_i: {
    attack: 570,
    mpRecovery: 5.8,
    specialAttack: 685,
    critChance: 3.18,
    critDamage: 24.8,
    defense: 566,
    hp: 296,
    hpRecovery: 19.0,
    gpBonus: 0.36,
    specialDefense: 560,
  },
  eq_anel_promessa_ii: {
    attack: 630,
    mpRecovery: 6.4,
    specialAttack: 745,
    critChance: 3.78,
    critDamage: 27.8,
    defense: 626,
    hp: 356,
    hpRecovery: 22.0,
    gpBonus: 0.42,
    specialDefense: 620,
  },
  eq_anel_promessa_iii: {
    attack: 690,
    mpRecovery: 7.0,
    specialAttack: 805,
    critChance: 4.38,
    critDamage: 30.8,
    defense: 686,
    hp: 416,
    hpRecovery: 25.0,
    gpBonus: 0.48,
    specialDefense: 680,
  },
  eq_anel_ciclo_infinito: {
    attack: 720,
    mpRecovery: 7.3,
    specialAttack: 835,
    critChance: 4.68,
    critDamage: 32.3,
    defense: 716,
    hp: 446,
    hpRecovery: 26.5,
    gpBonus: 0.51,
    specialDefense: 710,
  },
  eq_brinco_dimensao_completa: {
    attack: 458,
    mpRecovery: 6.41,
    specialAttack: 778,
    critChance: 2.98,
    critDamage: 26.55,
    defense: 259,
    hp: 259,
    hpRecovery: 14.5,
    gpBonus: 0.31,
    specialDefense: 470,
    contaminationResist: 2.1,
  },
  eq_piercing_dimensao_completa: {
    attack: 458,
    mpRecovery: 6.41,
    specialAttack: 778,
    critChance: 2.98,
    critDamage: 26.55,
    defense: 259,
    hp: 259,
    hpRecovery: 14.5,
    gpBonus: 0.31,
    specialDefense: 470,
    contaminationResist: 2.1,
  },
  eq_brinco_dimensao_perfeita: {
    attack: 474,
    mpRecovery: 6.63,
    specialAttack: 806,
    critChance: 3.08,
    critDamage: 27.48,
    defense: 273,
    hp: 273,
    hpRecovery: 15.0,
    gpBonus: 0.31,
    specialDefense: 486,
  },
  eq_piercing_dimensao_perfeita: {
    attack: 474,
    mpRecovery: 6.63,
    specialAttack: 806,
    critChance: 3.08,
    critDamage: 27.48,
    defense: 273,
    hp: 273,
    hpRecovery: 15.0,
    gpBonus: 0.31,
    specialDefense: 486,
  },
  eq_brinco_outro_mundo_ordem: {
    attack: 474,
    mpRecovery: 6.63,
    specialAttack: 806,
    critChance: 3.08,
    critDamage: 27.48,
    defense: 273,
    hp: 273,
    hpRecovery: 15.0,
    gpBonus: 0.31,
    specialDefense: 486,
  },
  eq_piercing_outro_mundo_ordem: {
    attack: 474,
    mpRecovery: 6.63,
    specialAttack: 806,
    critChance: 3.08,
    critDamage: 27.48,
    defense: 273,
    hp: 273,
    hpRecovery: 15.0,
    gpBonus: 0.31,
    specialDefense: 486,
  },
  eq_brinco_outro_mundo_caos: {
    attack: 490,
    mpRecovery: 6.86,
    specialAttack: 833,
    critChance: 3.19,
    critDamage: 28.42,
    defense: 287,
    hp: 287,
    hpRecovery: 15.5,
    gpBonus: 0.32,
    specialDefense: 502,
  },
  eq_piercing_outro_mundo_caos: {
    attack: 490,
    mpRecovery: 6.86,
    specialAttack: 833,
    critChance: 3.19,
    critDamage: 28.42,
    defense: 287,
    hp: 287,
    hpRecovery: 15.5,
    gpBonus: 0.32,
    specialDefense: 502,
  },
};

export function getItemPropertyValuesMap(item) {
  if (!item || typeof item !== 'object') return null;
  if (item.propertyValues && typeof item.propertyValues === 'object') {
    return item.propertyValues;
  }
  if (item.id && ITEM_PROPERTY_VALUES_BY_ID[item.id]) {
    return ITEM_PROPERTY_VALUES_BY_ID[item.id];
  }
  return null;
}

export function inferEquipmentLevel(item, slotKey = null) {
  if (item?.level) return Number(item.level);
  const id = (item?.id || '').toLowerCase();
  const name = (item?.name || '').toLowerCase();
  if (id === 'eq_anel_harkyon') return 65;
  if (id.includes('_fenix') || name.includes('fênix') || name.includes('fenix')) {
    const isAcc =
      ['diadema', 'mascara', 'asas', 'facas', 'escudos'].includes(slotKey) ||
      /(diadema|asas|facas|escudos)/.test(id) ||
      /(diadema|asas|facas|escudos)/.test(name);
    return isAcc ? 82 : 80;
  }
  if (item?.setId === 'dragao_ferro' || id.includes('_berkas_epico')) {
    return 83;
  }
  return 85;
}

export function getAllowedPropertiesForItem(item) {
  const defs = getPackageProperties(item);
  return !item || inferEquipmentRarity(item) === 'ancestral'
    ? defs
    : defs.filter(def => def.key !== 'backAttackDmg');
}

function getPackageProperties(item) {
  if (!item) return EQUIPMENT_PROPERTY_DEFS;
  const itemPropMap = getItemPropertyValuesMap(item);
  if (itemPropMap) {
    const allowed = new Set(Object.keys(itemPropMap));
    return EQUIPMENT_PROPERTY_DEFS.filter((def) => allowed.has(def.key));
  }
  const id = (item.id || '').toLowerCase();
  const name = (item.name || '').toLowerCase();
  if (item.setId === 'guardioes' || id.includes('_guardiao') || name.includes('guardi')) {
    const allowed = new Set(EQUIPMENT_PACKAGE_ALLOWED_PROPERTIES.guardioes);
    return EQUIPMENT_PROPERTY_DEFS.filter((def) => allowed.has(def.key));
  }
  if (id.includes('_fenix') || name.includes('fênix') || name.includes('fenix')) {
    const allowed = new Set(EQUIPMENT_PACKAGE_ALLOWED_PROPERTIES.fenix);
    return EQUIPMENT_PROPERTY_DEFS.filter((def) => allowed.has(def.key));
  }
  if (item.setId === 'dragao_ferro' || id.includes('_berkas_epico')) {
    const allowed = new Set(EQUIPMENT_PACKAGE_ALLOWED_PROPERTIES.dragao_ferro);
    return EQUIPMENT_PROPERTY_DEFS.filter((def) => allowed.has(def.key));
  }
  if (item.setId === 'tid' || (id.includes('_berkas') && !id.includes('_raro'))) {
    const allowed = new Set(EQUIPMENT_PACKAGE_ALLOWED_PROPERTIES.tid);
    return EQUIPMENT_PROPERTY_DEFS.filter((def) => allowed.has(def.key));
  }
  return EQUIPMENT_PROPERTY_DEFS;
}

export function getStandardPropertyDefault(propKey, itemLevel, item = null) {
  const itemPropMap = getItemPropertyValuesMap(item);
  if (itemPropMap && itemPropMap[propKey] !== undefined) {
    return itemPropMap[propKey];
  }
  const levelTable = itemLevel ? EQUIPMENT_PROPERTY_BY_LEVEL[Number(itemLevel)] : null;
  if (levelTable && levelTable[propKey] !== undefined) {
    return levelTable[propKey];
  }
  const def = EQUIPMENT_PROPERTY_MAP[propKey];
  return def ? def.defaultStandard : 0;
}

/**
 * Presets de Cartas de Monstro comuns para agilizar o encaixe (além de edição livre)
 */
export const MONSTER_CARD_PRESETS = [
  {
    id: 'card_divindade_uno',
    name: 'A Divindade Uno',
    stats: [
      { key: 'critDamage', value: 31.5 },
      { key: 'contaminationResist', value: 0.47 },
    ],
  },
  {
    id: 'card_crit_dmg_30',
    name: 'Carta Dano Crítico +30%',
    stats: [{ key: 'critDamage', value: 30.0 }],
  },
  {
    id: 'card_crit_chance_35',
    name: 'Carta Acerto Crítico +3.50%',
    stats: [{ key: 'critChance', value: 3.5 }],
  },
  {
    id: 'card_atk_550',
    name: 'Carta Ataque +550',
    stats: [{ key: 'attack', value: 550 }],
  },
  {
    id: 'card_satk_850',
    name: 'Carta Ataque Especial +850',
    stats: [{ key: 'specialAttack', value: 850 }],
  },
  {
    id: 'card_mp_rec_22',
    name: 'Carta Recup. MP/AP +22%',
    stats: [{ key: 'mpRecovery', value: 22.0 }],
  },
  {
    id: 'card_hp_rec_22',
    name: 'Carta Recup. HP +22%',
    stats: [{ key: 'hpRecovery', value: 22.0 }],
  },
  {
    id: 'card_contam_25',
    name: 'Carta Resist. Contaminação +2.50%',
    stats: [{ key: 'contaminationResist', value: 2.5 }],
  },
];

/**
 * Conjuntos de Equipamento oficiais (extraídos das prints do jogo)
 */
export const EQUIPMENT_SETS = {
  void: {
    id: 'void',
    name: 'Desafiante do Vazio',
    maxPieces: 12,
    bonuses: [
      { pieces: 2, label: 'Recuperação de MP/AP +17.40%', stats: { mpRecovery: 17.4 } },
      { pieces: 3, label: 'Absorção de MP/AP +2.241', stats: { mpDrain: 2241 } },
      { pieces: 4, label: 'Acerto Crítico +3.50%', stats: { critChance: 3.5 } },
      { pieces: 5, label: 'Defesa Especial +564', stats: { specialDefense: 564 } },
      { pieces: 6, label: 'Ataque Especial +338', stats: { specialAttack: 338 } },
      { pieces: 7, label: 'Dano de Ataque pelas Costas +3.00%', stats: { backAttackDmg: 3 } },
      { pieces: 8, label: 'Recuperação de MP da Mascote +2.00%', stats: { petMpRecovery: 2 } },
      { pieces: 9, label: 'Vitalidade +169', stats: { hp: 169 } },
      { pieces: 10, label: 'Ataque +102', stats: { attack: 102 } },
      { pieces: 11, label: 'Defesa +169', stats: { defense: 169 } },
      { pieces: 12, label: 'Dano Crítico +5.00%', stats: { critDamage: 5 } },
    ],
  },
  tid: {
    id: 'tid',
    name: 'Conjunto do Verdadeiro Dragão de Ferro',
    maxPieces: 12,
    bonuses: [
      { pieces: 2, label: 'Defesa +141', stats: { defense: 141 } },
      { pieces: 3, label: 'Ataque +85', stats: { attack: 85 } },
      { pieces: 4, label: 'Vitalidade +141', stats: { hp: 141 } },
      { pieces: 5, label: 'Defesa Especial +470', stats: { specialDefense: 470 } },
      { pieces: 6, label: 'Absorção de MP/AP +1.868', stats: { mpDrain: 1868 } },
      { pieces: 7, label: 'Recuperação de HP +14.50%', stats: { hpRecovery: 14.5 } },
      { pieces: 8, label: 'Red. Custo MP/AP Contra-Ataque +21.00%', stats: { counterMpCostReduction: 21 } },
      { pieces: 10, label: 'Recuperação de MP/AP +14.50%', stats: { mpRecovery: 14.5 } },
      { pieces: 11, label: 'Absorção de HP +1.868', stats: { hpDrain: 1868 } },
      { pieces: 12, label: 'Acerto Crítico +3.68%, Ataque Especial +282', stats: { critChance: 3.68, specialAttack: 282 } },
    ],
  },
  dragao_ferro: {
    id: 'dragao_ferro',
    name: 'Conjunto do Dragão de Ferro',
    maxPieces: 12,
    bonuses: [
      { pieces: 2, label: 'Defesa +137', stats: { defense: 137 } },
      { pieces: 3, label: 'Ataque +83', stats: { attack: 83 } },
      { pieces: 4, label: 'Vitalidade +137', stats: { hp: 137 } },
      { pieces: 5, label: 'Defesa Especial +455', stats: { specialDefense: 455 } },
      { pieces: 6, label: 'Absorção de MP/AP +1.783', stats: { mpDrain: 1783 } },
      { pieces: 7, label: 'Recuperação de HP +14.00%', stats: { hpRecovery: 14 } },
      { pieces: 8, label: 'Red. Custo MP/AP Contra-Ataque -20.60%', stats: { counterMpCostReduction: 20.6 } },
      { pieces: 10, label: 'Recuperação de MP/AP +14.00%', stats: { mpRecovery: 14 } },
      { pieces: 11, label: 'Absorção de HP +1.783', stats: { hpDrain: 1783 } },
      { pieces: 12, label: 'Acerto Crítico +3.64%, Ataque Especial +272', stats: { critChance: 3.64, specialAttack: 272 } },
    ],
  },
  guardioes: {
    id: 'guardioes',
    name: 'Conjunto dos Guardiões Dimensionais',
    maxPieces: 11,
    bonuses: Array.from({ length: 10 }, (_, idx) => ({
      pieces: idx + 2,
      label: 'Resistência a Contaminação +2.00%',
      stats: { contaminationResist: 2 },
    })),
  },
  dimensao_perfeita: {
    id: 'dimensao_perfeita',
    name: 'Conjunto da Dimensão Perfeita',
    maxPieces: 2,
    bonuses: [
      {
        pieces: 2,
        label: 'Acerto Crítico +2.50%, Dano Crítico +25.00%',
        stats: { critChance: 2.5, critDamage: 25 },
      },
    ],
  },
  dimensao_completa: {
    id: 'dimensao_completa',
    name: 'Conjunto da Dimensão Completa',
    maxPieces: 2,
    bonuses: [
      {
        pieces: 2,
        label: 'Acerto Crítico +1.98%, Dano Crítico +20.80%',
        stats: { critChance: 1.98, critDamage: 20.8 },
      },
    ],
  },
  dimensao_enfraquecida: {
    id: 'dimensao_enfraquecida',
    name: 'Conjunto da Dimensão Enfraquecida',
    maxPieces: 2,
    bonuses: [],
  },
  caos_desordem: {
    id: 'caos_desordem',
    name: 'Caos e Desordem',
    maxPieces: 2,
    bonuses: [
      {
        pieces: 2,
        label: 'Acerto Crítico +3.00%, Dano Crítico +30.00%',
        stats: { critChance: 3.0, critDamage: 30 },
      },
    ],
  },
  superador_julgamentos: {
    id: 'superador_julgamentos',
    name: 'Conjunto do Superador de Julgamentos',
    maxPieces: 3,
    bonuses: [
      {
        pieces: 2,
        label: 'Acerto Crítico +1.20%, Dano Crítico +15.00%',
        stats: { critChance: 1.2, critDamage: 15 },
      },
      {
        pieces: 3,
        label: 'Ataque +275',
        stats: { attack: 275 },
      },
    ],
  },
};

// Ordem de grade dos brincos/piercings da família Dimensão (da menor para a maior)
export const DIMENSAO_EARRING_SET_RANK = [
  'dimensao_enfraquecida',
  'dimensao_completa',
  'dimensao_perfeita',
];

export function getEquipmentRarityMeta(rarityId) {
  return EQUIPMENT_RARITIES[rarityId] || EQUIPMENT_RARITIES.lendario;
}

export function inferEquipmentRarity(item) {
  if (item?.rarity && EQUIPMENT_RARITIES[item.rarity]) return item.rarity;
  const tier = (item?.tier || '').toLowerCase();
  const id = (item?.id || '').toLowerCase();
  const name = (item?.name || '').toLowerCase();
  if (tier.includes('ancestral') || id.includes('_void') || name.includes('vazio') || name.includes('void')) {
    return 'ancestral';
  }
  if (tier.includes('lend')) return 'lendario';
  if (
    tier.includes('épic') ||
    tier.includes('epic') ||
    id.includes('_guardiao') ||
    id.includes('_fenix') ||
    name.includes('guardi') ||
    name.includes('fênix') ||
    name.includes('fenix')
  ) {
    return 'epico';
  }
  if (tier.includes('raro') || tier.includes('comum')) return 'raro';
  return 'lendario';
}

export function inferEquipmentSetId(item) {
  if (item?.setId && EQUIPMENT_SETS[item.setId]) return item.setId;
  const id = (item?.id || '').toLowerCase();
  const name = (item?.name || '').toLowerCase();
  if (id.includes('_void') || name.includes('vazio') || name.includes('void')) return 'void';
  if (id.includes('_berkas_epico')) return 'dragao_ferro';
  if (id.includes('_tid') || id.includes('_berkas') || name.includes('dragão de ferro') || name.includes('berkas') || name.includes('tid')) {
    return 'tid';
  }
  if (name.includes('outro mundo do caos') || id.includes('outro_mundo_caos')) return 'caos_desordem';
  if (name.includes('dimensão perfeita') || id.includes('dimensao_perfeita')) return 'dimensao_perfeita';
  if (name.includes('dimensão completa') || id.includes('dimensao_completa')) return 'dimensao_completa';
  if (name.includes('dimensão enfraquecida') || id.includes('guardioes_raro')) return 'dimensao_enfraquecida';
  if (name.includes('harkyon') || id.includes('harkyon')) return 'superador_julgamentos';
  if (name.includes('guardi') && !id.includes('_brinco_') && !id.includes('_piercing_')) return 'guardioes';
  return null;
}

export function getFortificationStatBonus(slotKey, level = 0, rarityId = 'lendario') {
  const def = FORTIFICATION_SLOT_STAT[slotKey];
  if (!def) return null;
  const maxLvl = getEquipmentRarityMeta(rarityId).maxStoneLevel;
  const lvl = Math.max(0, Math.min(maxLvl, Math.floor(Number(level) || 0)));
  return {
    statKey: def.statKey,
    statLabel: def.statLabel,
    level: lvl,
    value: def.totals[lvl] || 0,
  };
}

export function formatEquipStatValue(statKey, value) {
  const def = EQUIPMENT_PROPERTY_MAP[statKey];
  const isPct =
    def?.isPercent ??
    ['critChance', 'critDamage', 'critDamageReduction', 'mpRecovery', 'hpRecovery', 'contaminationResist', 'petMpRecovery', 'moveSpeed', 'backAttackDmg', 'expBonus', 'gpBonus', 'hellSpearChance', 'counterMpCostReduction'].includes(
      statKey
    );
  const num = Number(value) || 0;
  return isPct ? `${num.toFixed(2)}%` : Math.round(num).toLocaleString('pt-BR');
}

/**
 * Extrai TODOS os status de um equipamento equipado:
 * base stats + propriedades (limitadas pela raridade) + cartas (limitadas pela raridade) +
 * pedra de fortificação (nível + 1 propriedade + bônus +3% Dano Crítico no +18 Ancestral).
 */
export function extractEquipmentItemStats(item, slotKey = null) {
  const out = {};
  if (!item || typeof item !== 'object') return out;

  const add = (key, val) => {
    const num = Number(val);
    if (key && Number.isFinite(num) && num !== 0) {
      out[key] = (out[key] || 0) + num;
    }
  };

  // 1. Atributos base do item
  if (item.stats && typeof item.stats === 'object') {
    for (const [k, v] of Object.entries(item.stats)) {
      add(k, v);
    }
  }

  const rarityId = inferEquipmentRarity(item);
  const rarityMeta = getEquipmentRarityMeta(rarityId);

  // 2. Propriedades customizadas (até propertySlots da raridade)
  if (Array.isArray(item.properties)) {
    item.properties.slice(0, rarityMeta.propertySlots).forEach((prop) => {
      if (prop && prop.key) {
        add(prop.key, prop.value);
      }
    });
  }

  // 3. Cartas encaixadas (apenas em slots fortificáveis, até cardSlots da raridade)
  if (slotKey && canSlotHaveStoneAndCards(slotKey) && Array.isArray(item.cards)) {
    item.cards.slice(0, rarityMeta.cardSlots).forEach((card) => {
      if (!card || typeof card !== 'object') return;
      if (Array.isArray(card.stats)) {
        card.stats.forEach((st) => {
          if (st && st.key) add(st.key, st.value);
        });
      }
    });
  }

  // 4. Pedra de Fortificação (item.stone === null/undefined = sem pedra; objeto presente = pedra equipada, inclusive +0)
  if (slotKey && canSlotHaveStoneAndCards(slotKey) && item.stone && typeof item.stone === 'object') {
    const bonus = getFortificationStatBonus(slotKey, item.stone.level, rarityId);
    if (bonus && bonus.value > 0) {
      add(bonus.statKey, bonus.value);
    }
    if (rarityId === 'ancestral' && bonus && bonus.level >= 18) {
      add('critDamage', 3.0);
    }
    const stoneProp = findStonePropertyById(slotKey, rarityId, item.stone.propertyId);
    if (stoneProp && stoneProp.statKey) {
      add(stoneProp.statKey, stoneProp.value);
    }
  }

  return out;
}

/**
 * Calcula todos os Efeitos de Conjunto ativos nos equipamentos equipados do personagem.
 * Regra de Brincos/Piercings da Dimensão: 2 peças da mesma família mas de grades diferentes
 * ativam o efeito de conjunto da grade menor (ex: Lendário + Épico -> ativa conjunto Épico).
 */
export function calculateEquipmentSetEffects(equipmentMap) {
  const counts = {};
  const crossGradeOverrides = {};

  if (equipmentMap && typeof equipmentMap === 'object') {
    for (const item of Object.values(equipmentMap)) {
      if (!item || typeof item !== 'object') continue;
      const setId = inferEquipmentSetId(item);
      if (!setId) continue;
      counts[setId] = (counts[setId] || 0) + 1;
    }

    // Cross-grade entre Brinco e Piercing da família Dimensão
    const brincoSetId = equipmentMap.brinco ? inferEquipmentSetId(equipmentMap.brinco) : null;
    const piercingSetId = equipmentMap.piercing ? inferEquipmentSetId(equipmentMap.piercing) : null;
    const brincoRank = DIMENSAO_EARRING_SET_RANK.indexOf(brincoSetId);
    const piercingRank = DIMENSAO_EARRING_SET_RANK.indexOf(piercingSetId);
    if (brincoRank >= 0 && piercingRank >= 0 && brincoRank !== piercingRank) {
      const lowerSetId = DIMENSAO_EARRING_SET_RANK[Math.min(brincoRank, piercingRank)];
      const higherSetId = DIMENSAO_EARRING_SET_RANK[Math.max(brincoRank, piercingRank)];
      counts[lowerSetId] = Math.max(counts[lowerSetId] || 0, 2);
      crossGradeOverrides[higherSetId] = lowerSetId;
    }
  }

  const activeSets = [];
  const statusBonuses = {};

  for (const [setId, count] of Object.entries(counts)) {
    const setDef = EQUIPMENT_SETS[setId];
    if (!setDef) continue;
    const activeTiers = setDef.bonuses.filter((b) => count >= b.pieces);
    activeSets.push({
      ...setDef,
      equippedCount: count,
      activeTiers,
    });
    for (const tier of activeTiers) {
      for (const [statKey, val] of Object.entries(tier.stats)) {
        statusBonuses[statKey] = (statusBonuses[statKey] || 0) + val;
      }
    }
  }

  return { counts, crossGradeOverrides, activeSets, statusBonuses };
}

/**
 * Estilo in-game do número da Pedra de Fortificação:
 * - +0 a +9: Branco
 * - +10 a +15: Azul
 * - +16: Dourado
 * - +17: Roxo / Lilás
 * - +18: Vermelho vivo/escarlate (distinto do rosa/rubi Ancestral)
 */
export function getStoneLevelStyle(level) {
  const lvl = Math.max(0, Math.floor(Number(level) || 0));
  if (lvl >= 18) {
    return {
      textColor: '#ff3b1f',
      bgColor: 'rgba(20, 6, 4, 0.94)',
      borderColor: '#ff5c33',
      textClass: 'text-[#ff3b1f]',
    };
  }
  if (lvl === 17) {
    return {
      textColor: '#d8b4fe',
      bgColor: 'rgba(22, 10, 36, 0.92)',
      borderColor: '#c084fc',
      textClass: 'text-purple-300',
    };
  }
  if (lvl === 16) {
    return {
      textColor: '#facc15',
      bgColor: 'rgba(28, 20, 4, 0.92)',
      borderColor: '#eab308',
      textClass: 'text-yellow-300',
    };
  }
  if (lvl >= 10) {
    return {
      textColor: '#38bdf8',
      bgColor: 'rgba(7, 22, 38, 0.92)',
      borderColor: '#38bdf8',
      textClass: 'text-sky-400',
    };
  }
  return {
    textColor: '#ffffff',
    bgColor: 'rgba(15, 23, 42, 0.9)',
    borderColor: 'rgba(255, 255, 255, 0.45)',
    textClass: 'text-white',
  };
}

export const ROLL_GRADE_STYLES = {
  normal: {
    id: 'normal',
    label: 'Normal',
    textClass: 'text-zinc-200',
    badgeClass: 'bg-zinc-500/15 text-zinc-200 border-zinc-400/40',
    borderClass: 'border-zinc-400/70 bg-zinc-900/80 text-zinc-200',
    diamondClass: 'text-zinc-300',
  },
  raro: {
    id: 'raro',
    label: 'Raro',
    textClass: 'text-sky-400',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/45',
    borderClass: 'border-sky-400/80 bg-sky-950/60 text-sky-300',
    diamondClass: 'text-sky-400',
  },
  epico: {
    id: 'epico',
    label: 'Épico',
    textClass: 'text-amber-300',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/45',
    borderClass: 'border-amber-400/80 bg-amber-950/55 text-amber-300',
    diamondClass: 'text-amber-300',
  },
  lendario: {
    id: 'lendario',
    label: 'Lendário',
    textClass: 'text-fuchsia-400',
    badgeClass: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/45',
    borderClass: 'border-fuchsia-400/80 bg-fuchsia-950/55 text-fuchsia-300',
    diamondClass: 'text-fuchsia-400',
  },
  ancestral: {
    id: 'ancestral',
    label: 'Ancestral',
    textClass: 'text-rose-400',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/50',
    borderClass: 'border-rose-500/85 bg-rose-950/60 text-rose-400',
    diamondClass: 'text-rose-400',
  },
};

/**
 * Classifica o grau (cor in-game) de uma propriedade de Equipamento Ancestral (Vazio)
 * com base na posição relativa dentro da faixa [min, max]:
 * - >= 95%: Ancestral (Vermelho)
 * - >= 80%: Lendário (Lilás)
 * - >= 55%: Épico (Amarelo)
 * - >= 25%: Raro (Azul)
 * - <  25%: Normal (Branco)
 */
const VOID_ACCESSORY_SLOTS = new Set(['diadema', 'mascara', 'asas', 'facas', 'escudos']);

export function getAncestralPropertyRollGrade(propKey, value, slotKey = null) {
  const def = EQUIPMENT_PROPERTY_MAP[propKey];
  if (!def || def.ancestralMin === undefined || def.ancestralMax === undefined) {
    return ROLL_GRADE_STYLES.raro;
  }
  const isVoidAccBackAtk = propKey === 'backAttackDmg' && VOID_ACCESSORY_SLOTS.has(slotKey);
  const min = isVoidAccBackAtk ? 0.51 : def.ancestralMin;
  const max = isVoidAccBackAtk ? 2.5 : def.ancestralMax;
  const num = Number(value);
  if (!Number.isFinite(num) || max <= min) return ROLL_GRADE_STYLES.normal;
  const ratio = Math.max(0, Math.min(1, (num - min) / (max - min)));
  if (ratio >= 0.95) return ROLL_GRADE_STYLES.ancestral;
  if (ratio >= 0.8) return ROLL_GRADE_STYLES.lendario;
  if (ratio >= 0.55) return ROLL_GRADE_STYLES.epico;
  if (ratio >= 0.25) return ROLL_GRADE_STYLES.raro;
  return ROLL_GRADE_STYLES.normal;
}
