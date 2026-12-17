export const EQUIPMENT_LEFT_SLOTS = [
  { key: 'elmo', label: 'Elmo' },
  { key: 'cota', label: 'Cota' },
  { key: 'calca', label: 'Calça' },
  { key: 'luva', label: 'Luva' },
  { key: 'bota', label: 'Bota' },
  { key: 'capa', label: 'Capa' },
];

export const EQUIPMENT_WEAPON_SLOT = { key: 'arma', label: 'Arma' };

export const EQUIPMENT_RIGHT_ROWS = [
  [
    { key: 'diadema', label: 'Diadema' },
    { key: 'anel', label: 'Anel' },
  ],
  [
    { key: 'mascara', label: 'Máscara' },
    { key: 'colar', label: 'Colar' },
  ],
  [
    { key: 'asas', label: 'Asas' },
    { key: 'tornozeleira', label: 'Tornozeleira' },
  ],
  [
    { key: 'facas', label: 'Facas' },
    { key: 'brinco', label: 'Brinco' },
  ],
  [
    { key: 'escudos', label: 'Escudos' },
    { key: 'piercing', label: 'Piercing' },
  ],
];

export const ALL_EQUIPMENT_SLOTS = [
  ...EQUIPMENT_LEFT_SLOTS,
  EQUIPMENT_WEAPON_SLOT,
  ...EQUIPMENT_RIGHT_ROWS.flat(),
];

export const ALL_EQUIPMENT_SLOT_KEYS = ALL_EQUIPMENT_SLOTS.map((s) => s.key);

export const EQUIPMENT_SLOT_TO_VOID_PIECE = {
  arma: { group: 'voidSet', key: 'weapon' },
  elmo: { group: 'voidSet', key: 'helm' },
  cota: { group: 'voidSet', key: 'upper' },
  calca: { group: 'voidSet', key: 'lower' },
  luva: { group: 'voidSet', key: 'gloves' },
  bota: { group: 'voidSet', key: 'shoes' },
  capa: { group: 'voidSet', key: 'cape' },
  diadema: { group: 'voidAcc', key: 'diadema' },
  mascara: { group: 'voidAcc', key: 'mascara' },
  asas: { group: 'voidAcc', key: 'asas' },
  facas: { group: 'voidAcc', key: 'facas' },
  escudos: { group: 'voidAcc', key: 'escudos' },
};

export function isVoidEquipmentItem(item) {
  if (!item || typeof item !== 'object') return false;
  if (typeof item.id === 'string' && item.id.toLowerCase().includes('_void')) return true;
  if (typeof item.name === 'string' && /(vazio|\bvoid\b)/i.test(item.name)) return true;
  return false;
}

export const VISUAL_TRAJE_SLOT = { key: 'traje', label: 'Traje' };

export const VISUAL_RIGHT_ROWS = [
  [
    { key: 'arma1', label: 'Arma 1ª' },
    { key: 'arma2', label: 'Arma 2ª' },
  ],
  [
    { key: 'arma3', label: 'Arma 3ª' },
    { key: 'arma4', label: 'Arma 4ª' },
  ],
  [null, { key: 'diadema', label: 'Diadema' }],
  [
    { key: 'mascara', label: 'Máscara' },
    { key: 'colar', label: 'Colar' },
  ],
  [
    { key: 'asas', label: 'Asas' },
    { key: 'tornozeleira', label: 'Tornozeleira' },
  ],
  [null, { key: 'facas', label: 'Facas' }],
  [null, { key: 'escudos', label: 'Escudos' }],
];

export const ALL_VISUAL_SLOT_KEYS = [
  ...EQUIPMENT_LEFT_SLOTS.map((s) => s.key),
  VISUAL_TRAJE_SLOT.key,
  ...VISUAL_RIGHT_ROWS.flat().filter(Boolean).map((s) => s.key),
];

export const PET_SLOT = { key: 'pet', label: 'Pet' };
export const TITLE_SLOT = { key: 'title', label: 'Título' };

export const RUNE_SLOTS = [0, 1, 2, 3, 4].map((index) => ({
  index,
  key: `rune_${index + 1}`,
  label: `Runa ${index + 1}`,
  slotLabel: `Slot ${index + 1}`,
}));

export const CHARACTER_SUBTABS = [
  { id: 'equipment', label: 'Equipamento' },
  { id: 'visual', label: 'Visual' },
  { id: 'pet', label: 'Pet' },
  { id: 'runes', label: 'Runas' },
  { id: 'awakening', label: 'Despertar' },
];

/**
 * Catálogo base de equipamentos por categoria/slot com status fictícios de exemplo
 * para testar o cálculo de Ataque Total e a sincronização com a aba Marcos.
 * Substitua pelos valores oficiais quando tiver a lista definitiva.
 */
export const DEFAULT_SLOT_ITEMS = {
  equipment: {
    elmo: [
      { id: 'eq_elmo_void', name: 'Elmo do Vazio (Void)', tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 3200, defense: 1850, hp: 1400, critChance: 6.5, critDamage: 28, specialAttack: 950 } },
      { id: 'eq_elmo_berkas', name: 'Elmo de Berkas (Lendário)', tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 2100, defense: 1250, hp: 950, critChance: 4.5, critDamage: 18, specialAttack: 600 } },
      { id: 'eq_elmo_berkas_epico', name: 'Elmo de Berkas (Épico)', tier: 'Épico', rarity: 'epico', setId: 'tid', stats: { attack: 1850, defense: 1100, hp: 840, critChance: 3.8, critDamage: 15, specialAttack: 520 } },
      { id: 'eq_elmo_berkas_raro', name: 'Elmo de Berkas (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1600, defense: 960, hp: 720, critChance: 3.2, critDamage: 12, specialAttack: 450 } },
      { id: 'eq_elmo_guardiao', name: 'Elmo dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { defense: 860 } },
      { id: 'eq_elmo_fenix', name: 'Elmo da Fênix Fantasma', tier: 'Épico', rarity: 'epico', stats: { attack: 1400, defense: 850, hp: 650, critChance: 3.0, critDamage: 12, specialAttack: 350 } },
    ],
    cota: [
      { id: 'eq_cota_void', name: 'Cota do Vazio (Void)', tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 3800, defense: 2600, hp: 1900, critChance: 6.0, critDamage: 32, specialAttack: 1100, mpRecovery: 8 } },
      { id: 'eq_cota_berkas', name: 'Cota de Berkas (Lendário)', tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 2450, defense: 1700, hp: 1250, critChance: 4.0, critDamage: 20, specialAttack: 700, mpRecovery: 5 } },
      { id: 'eq_cota_berkas_epico', name: 'Cota de Berkas (Épico)', tier: 'Épico', rarity: 'epico', setId: 'tid', stats: { attack: 2150, defense: 1500, hp: 1100, critChance: 3.5, critDamage: 17, specialAttack: 610, mpRecovery: 4 } },
      { id: 'eq_cota_berkas_raro', name: 'Cota de Berkas (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1850, defense: 1300, hp: 950, critChance: 3.0, critDamage: 14, specialAttack: 520, mpRecovery: 3 } },
      // TODO: aguardando print oficial de atributos base (Cota dos Guardiões Dimensionais)
      { id: 'eq_cota_guardiao', name: 'Cota dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { attack: 2050, defense: 1450, hp: 1050, critChance: 3.2, critDamage: 16, specialAttack: 580 } },
      { id: 'eq_cota_fenix', name: 'Cota da Fênix Fantasma', tier: 'Épico', rarity: 'epico', stats: { attack: 1650, defense: 1150, hp: 850, critChance: 2.5, critDamage: 14, specialAttack: 450 } },
    ],
    calca: [
      { id: 'eq_calca_void', name: 'Calça do Vazio (Void)', tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 3500, defense: 2300, hp: 1700, critChance: 5.5, critDamage: 30, specialAttack: 1000 } },
      { id: 'eq_calca_berkas', name: 'Calça de Berkas (Lendário)', tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 2300, defense: 1500, hp: 1100, critChance: 3.8, critDamage: 19, specialAttack: 650 } },
      { id: 'eq_calca_berkas_epico', name: 'Calça de Berkas (Épico)', tier: 'Épico', rarity: 'epico', setId: 'tid', stats: { attack: 2000, defense: 1320, hp: 960, critChance: 3.2, critDamage: 16, specialAttack: 560 } },
      { id: 'eq_calca_berkas_raro', name: 'Calça de Berkas (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1750, defense: 1150, hp: 840, critChance: 2.8, critDamage: 13, specialAttack: 480 } },
      // TODO: aguardando print oficial de atributos base (Calças dos Guardiões Dimensionais)
      { id: 'eq_calca_guardiao', name: 'Calças dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { attack: 1900, defense: 1250, hp: 920, critChance: 3.0, critDamage: 15, specialAttack: 520 } },
      { id: 'eq_calca_fenix', name: 'Calça da Fênix Fantasma', tier: 'Épico', rarity: 'epico', stats: { attack: 1500, defense: 1000, hp: 750, critChance: 2.5, critDamage: 12, specialAttack: 400 } },
    ],
    luva: [
      { id: 'eq_luva_void', name: 'Luva do Vazio (Void)', tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 4200, defense: 1400, hp: 1100, critChance: 8.5, critDamage: 40, specialAttack: 1250, allSkillDmg: 10 } },
      { id: 'eq_luva_berkas', name: 'Luva de Berkas (Lendário)', tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 2800, defense: 950, hp: 750, critChance: 5.8, critDamage: 26, specialAttack: 800, allSkillDmg: 5 } },
      { id: 'eq_luva_berkas_epico', name: 'Luva de Berkas (Épico)', tier: 'Épico', rarity: 'epico', setId: 'tid', stats: { attack: 2450, defense: 830, hp: 650, critChance: 5.0, critDamage: 22, specialAttack: 700, allSkillDmg: 4 } },
      { id: 'eq_luva_berkas_raro', name: 'Luva de Berkas (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 2100, defense: 720, hp: 560, critChance: 4.2, critDamage: 18, specialAttack: 600 } },
      { id: 'eq_luva_guardiao', name: 'Luvas dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { attack: 1194 } },
      { id: 'eq_luva_fenix', name: 'Luva da Fênix Fantasma', tier: 'Épico', rarity: 'epico', stats: { attack: 1850, defense: 650, hp: 500, critChance: 3.5, critDamage: 16, specialAttack: 500 } },
    ],
    bota: [
      { id: 'eq_bota_void', name: 'Bota do Vazio (Void)', tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 2900, defense: 1700, hp: 1300, critChance: 5.0, critDamage: 24, mpRecovery: 9, mpCostReduction: 6 } },
      { id: 'eq_bota_berkas', name: 'Bota de Berkas (Lendário)', tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 1950, defense: 1150, hp: 900, critChance: 3.5, critDamage: 16, mpRecovery: 6 } },
      { id: 'eq_bota_berkas_epico', name: 'Bota de Berkas (Épico)', tier: 'Épico', rarity: 'epico', setId: 'tid', stats: { attack: 1700, defense: 1000, hp: 780, critChance: 3.0, critDamage: 14, mpRecovery: 5 } },
      { id: 'eq_bota_berkas_raro', name: 'Bota de Berkas (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1480, defense: 880, hp: 680, critChance: 2.5, critDamage: 11, mpRecovery: 4 } },
      // TODO: aguardando print oficial de atributos base (Sapatos dos Guardiões Dimensionais)
      { id: 'eq_bota_guardiao', name: 'Sapatos dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { attack: 1600, defense: 980, hp: 760, critChance: 2.8, critDamage: 13, mpRecovery: 5 } },
      { id: 'eq_bota_fenix', name: 'Bota da Fênix Fantasma', tier: 'Épico', rarity: 'epico', stats: { attack: 1300, defense: 800, hp: 600, critChance: 2.0, critDamage: 10, mpRecovery: 4 } },
    ],
    capa: [
      { id: 'eq_capa_void', name: 'Capa do Vazio (Void)', tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 3100, defense: 1950, hp: 1500, critChance: 5.5, critDamage: 26, backAttackDmg: 8, bossDmg: 10 } },
      { id: 'eq_capa_berkas', name: 'Capa de Berkas (Lendário)', tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 2050, defense: 1300, hp: 1000, critChance: 3.5, critDamage: 17, bossDmg: 5 } },
      { id: 'eq_capa_berkas_epico', name: 'Capa de Berkas (Épico)', tier: 'Épico', rarity: 'epico', setId: 'tid', stats: { attack: 1800, defense: 1150, hp: 880, critChance: 3.0, critDamage: 14, bossDmg: 4 } },
      { id: 'eq_capa_berkas_raro', name: 'Capa de Berkas (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1550, defense: 1000, hp: 760, critChance: 2.5, critDamage: 12 } },
      { id: 'eq_capa_guardiao', name: 'Capa dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { hp: 955 } },
      { id: 'eq_capa_fenix', name: 'Capa da Fênix Fantasma', tier: 'Épico', rarity: 'epico', stats: { attack: 1350, defense: 900, hp: 700, critChance: 2.0, critDamage: 11 } },
    ],
    arma: [
      { id: 'eq_arma_void', name: 'Arma do Vazio (Void)', tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 9500, specialAttack: 3400, critChance: 12.0, critDamage: 55, bossDmg: 15, allSkillDmg: 12, hellSpearChance: 8, hellSpearDamage: 450 } },
      { id: 'eq_arma_berkas', name: 'Arma de Berkas (Lendário)', tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 6400, specialAttack: 2200, critChance: 8.5, critDamage: 36, bossDmg: 8, allSkillDmg: 6, hellSpearChance: 5, hellSpearDamage: 280 } },
      { id: 'eq_arma_berkas_epico', name: 'Arma de Berkas (Épico)', tier: 'Épico', rarity: 'epico', setId: 'tid', stats: { attack: 5600, specialAttack: 1900, critChance: 7.2, critDamage: 30, bossDmg: 6, allSkillDmg: 4, hellSpearChance: 4, hellSpearDamage: 220 } },
      { id: 'eq_arma_berkas_raro', name: 'Arma de Berkas (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 4800, specialAttack: 1600, critChance: 6.0, critDamage: 25, hellSpearChance: 3, hellSpearDamage: 180 } },
      { id: 'eq_arma_fenix', name: 'Arma da Fênix Fantasma', tier: 'Épico', rarity: 'epico', stats: { attack: 4300, specialAttack: 1400, critChance: 5.5, critDamage: 22, hellSpearChance: 3, hellSpearDamage: 160 } },
    ],
    diadema: [
      { id: 'eq_diadema_void', name: 'Diadema do Vazio (Void)', tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 2600, specialAttack: 900, critChance: 5.5, critDamage: 24, mpRecovery: 6 } },
      { id: 'eq_diadema_berkas', name: 'Diadema de Berkas (Lendário)', tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 1750, specialAttack: 600, critChance: 3.5, critDamage: 15, mpRecovery: 4 } },
      { id: 'eq_diadema_berkas_epico', name: 'Diadema de Berkas (Épico)', tier: 'Épico', rarity: 'epico', setId: 'tid', stats: { attack: 1520, specialAttack: 520, critChance: 3.0, critDamage: 13, mpRecovery: 3 } },
      { id: 'eq_diadema_berkas_raro', name: 'Diadema de Berkas (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1320, specialAttack: 450, critChance: 2.5, critDamage: 11 } },
      { id: 'eq_diadema_guardiao', name: 'Diadema dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { defense: 191, hp: 287 } },
      { id: 'eq_diadema_fenix', name: 'Diadema da Fênix Fantasma', tier: 'Épico', rarity: 'epico', stats: { attack: 1250, specialAttack: 420, critChance: 2.2, critDamage: 10 } },
    ],
    mascara: [
      { id: 'eq_mascara_void', name: 'Máscara do Vazio (Void)', tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 2500, specialAttack: 850, critChance: 5.0, critDamage: 22, backAttackDmg: 6 } },
      { id: 'eq_mascara_berkas', name: 'Máscara de Berkas (Lendário)', tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 1650, specialAttack: 550, critChance: 3.2, critDamage: 14 } },
      { id: 'eq_mascara_berkas_epico', name: 'Máscara de Berkas (Épico)', tier: 'Épico', rarity: 'epico', setId: 'tid', stats: { attack: 1450, specialAttack: 480, critChance: 2.8, critDamage: 12 } },
      { id: 'eq_mascara_berkas_raro', name: 'Máscara de Berkas (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1250, specialAttack: 410, critChance: 2.3, critDamage: 10 } },
      { id: 'eq_mascara_guardiao', name: 'Máscara dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { defense: 287, hp: 191 } },
    ],
    asas: [
      { id: 'eq_asas_void', name: 'Asas do Vazio (Void)', tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 3000, specialAttack: 1050, critChance: 6.0, critDamage: 28, allSkillDmg: 8, polarize: 5 } },
      { id: 'eq_asas_berkas', name: 'Asas de Berkas (Lendário)', tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 2000, specialAttack: 700, critChance: 4.0, critDamage: 18, allSkillDmg: 4 } },
      { id: 'eq_asas_berkas_epico', name: 'Asas de Berkas (Épico)', tier: 'Épico', rarity: 'epico', setId: 'tid', stats: { attack: 1750, specialAttack: 600, critChance: 3.4, critDamage: 15, allSkillDmg: 3 } },
      { id: 'eq_asas_berkas_raro', name: 'Asas de Berkas (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1500, specialAttack: 520, critChance: 2.8, critDamage: 12 } },
      { id: 'eq_asas_guardiao', name: 'Asas dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { attack: 239, defense: 239 } },
      { id: 'eq_asas_fenix', name: 'Asas da Fênix Fantasma', tier: 'Épico', rarity: 'epico', stats: { attack: 1400, specialAttack: 480, critChance: 2.5, critDamage: 12 } },
    ],
    facas: [
      { id: 'eq_facas_void', name: 'Facas do Vazio (Void)', tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 2800, specialAttack: 950, critChance: 5.5, critDamage: 25, backAttackDmg: 7 } },
      { id: 'eq_facas_berkas', name: 'Facas de Berkas (Lendário)', tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 1850, specialAttack: 600, critChance: 3.5, critDamage: 16 } },
      { id: 'eq_facas_berkas_epico', name: 'Facas de Berkas (Épico)', tier: 'Épico', rarity: 'epico', setId: 'tid', stats: { attack: 1620, specialAttack: 520, critChance: 3.0, critDamage: 13 } },
      { id: 'eq_facas_berkas_raro', name: 'Facas de Berkas (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1400, specialAttack: 450, critChance: 2.5, critDamage: 11 } },
      { id: 'eq_facas_guardiao', name: 'Facas dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { attack: 191, defense: 287 } },
      { id: 'eq_facas_fenix', name: 'Facas da Fênix Fantasma', tier: 'Épico', rarity: 'epico', stats: { attack: 1300, specialAttack: 420, critChance: 2.2, critDamage: 10 } },
    ],
    escudos: [
      { id: 'eq_escudos_void', name: 'Escudos do Vazio (Void)', tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 2600, defense: 1800, hp: 1400, critChance: 4.5, critDamage: 22, critDamageReduction: 12 } },
      { id: 'eq_escudos_berkas', name: 'Escudos de Berkas (Lendário)', tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 1700, defense: 1200, hp: 900, critChance: 3.0, critDamage: 14, critDamageReduction: 7 } },
      { id: 'eq_escudos_berkas_epico', name: 'Escudos de Berkas (Épico)', tier: 'Épico', rarity: 'epico', setId: 'tid', stats: { attack: 1480, defense: 1040, hp: 780, critChance: 2.6, critDamage: 12, critDamageReduction: 5 } },
      { id: 'eq_escudos_berkas_raro', name: 'Escudos de Berkas (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1280, defense: 900, hp: 680, critChance: 2.2, critDamage: 10 } },
      { id: 'eq_escudos_guardiao', name: 'Escudos dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { attack: 334, hp: 143 } },
      { id: 'eq_escudos_fenix', name: 'Escudos da Fênix Fantasma', tier: 'Épico', rarity: 'epico', stats: { attack: 1200, defense: 850, hp: 620, critChance: 2.0, critDamage: 9 } },
    ],
    anel: [
      { id: 'eq_anel_harkyon', name: 'Anel de Harkyon', tier: 'Endgame', stats: { attack: 2400, specialAttack: 850, critChance: 5.0, critDamage: 24, mpRecovery: 7 } },
      { id: 'eq_anel_gaia', name: 'Anel de Gaia', tier: 'Lendário', stats: { attack: 1600, specialAttack: 550, critChance: 3.5, critDamage: 15, mpRecovery: 4 } },
    ],
    colar: [
      { id: 'eq_colar_cash', name: 'Colar +9 (Cash / Evento)', tier: 'Lendário', stats: { attack: 1900, specialAttack: 750, critChance: 3.5, critDamage: 15 } },
      { id: 'eq_colar_gp', name: 'Colar do Vento +9', tier: 'Comum', stats: { attack: 950, specialAttack: 350, critChance: 1.5 } },
    ],
    tornozeleira: [
      { id: 'eq_tornozeleira_real', name: 'Tornozeleira Real +9', tier: 'Lendário', stats: { defense: 1400, hp: 1200, attack: 1200, critChance: 2.5, mpRecovery: 5 } },
      { id: 'eq_tornozeleira_magica', name: 'Tornozeleira Mágica +9', tier: 'Épico', stats: { defense: 900, hp: 800, attack: 750, critChance: 1.5 } },
    ],
    brinco: [
      { id: 'eq_brinco_caos', name: 'Brinco do Caos', tier: 'Endgame', stats: { attack: 3200, specialAttack: 1150, critChance: 6.0, critDamage: 28, bossDmg: 10, mpCostReduction: 5 } },
      { id: 'eq_brinco_lendario', name: 'Brinco Lendário (Fornalha / Altar)', tier: 'Lendário', stats: { attack: 2000, specialAttack: 700, critChance: 4.0, critDamage: 18, bossDmg: 5 } },
    ],
    piercing: [
      { id: 'eq_piercing_caos', name: 'Piercing do Caos', tier: 'Endgame', stats: { attack: 3100, specialAttack: 1100, critChance: 6.0, critDamage: 26, allSkillDmg: 8, generalCD: 5 } },
      { id: 'eq_piercing_lendario', name: 'Piercing Lendário (Torre)', tier: 'Lendário', stats: { attack: 1950, specialAttack: 650, critChance: 3.8, critDamage: 16, allSkillDmg: 4 } },
    ],
  },
  visual: {
    default: [
      { id: 'vis_sr_endgame', name: 'Visual SR (Sistema de Recompensas)', tier: 'SR', stats: { attack: 850, specialAttack: 320, critChance: 2.2, critDamage: 10 } },
      { id: 'vis_evento', name: 'Visual de Evento', tier: 'Evento', stats: { attack: 500, specialAttack: 180, critChance: 1.2, critDamage: 5 } },
      { id: 'vis_loja', name: 'Visual de Loja', tier: 'Visual', stats: { attack: 250, defense: 150, hp: 150 } },
    ],
  },
  pet: {
    pet: [
      { id: 'pet_sirius', name: 'Sirius', tier: 'Endgame', stats: { attack: 2200, specialAttack: 900, critChance: 4.0, critDamage: 18, mpRecovery: 10 } },
      { id: 'pet_sirioth', name: 'Sirioth', tier: 'Endgame', stats: { attack: 2100, specialAttack: 850, critChance: 3.8, critDamage: 16, mpRecovery: 9 } },
      { id: 'pet_rurion', name: 'Rurion', tier: 'Lendário', stats: { attack: 1700, specialAttack: 650, critChance: 3.0, critDamage: 12, mpRecovery: 7 } },
      { id: 'pet_chester', name: 'Chester', tier: 'Lendário', stats: { attack: 1500, specialAttack: 600, critChance: 2.5, critDamage: 10, mpRecovery: 6 } },
      { id: 'pet_selion', name: 'Selion', tier: 'Lendário', stats: { attack: 1450, specialAttack: 550, critChance: 2.5, critDamage: 10, mpRecovery: 6 } },
    ],
  },
  runes: {
    default: [
      { id: 'rune_raiva', name: 'Runa da Raiva', tier: 'Endgame', stats: { attack: 1800, specialAttack: 750, critChance: 3.5, critDamage: 18, allSkillDmg: 5 } },
      { id: 'rune_furia', name: 'Runa da Fúria', tier: 'Lendário', stats: { attack: 1250, specialAttack: 500, critChance: 2.5, critDamage: 12 } },
      { id: 'rune_resistencia', name: 'Runa da Resistência', tier: 'Lendário', stats: { defense: 1100, hp: 950, critDamageReduction: 6, hpRecovery: 4 } },
    ],
  },
  title: {
    title: [
      { id: 'title_apocalipse', name: 'Apocalipse do Mundo', tier: 'Endgame', stats: { attack: 1200, specialAttack: 650, critChance: 4.0, critDamage: 20, bossDmg: 10, contaminationResist: 10 } },
      { id: 'title_void', name: 'Conquistador do Vazio', tier: 'Endgame', stats: { attack: 1500, specialAttack: 800, critChance: 4.5, critDamage: 24, allSkillDmg: 5, bossDmg: 12 } },
      { id: 'title_berkas', name: 'Matador de Berkas', tier: 'Lendário', stats: { attack: 750, defense: 450, hp: 450, critChance: 2.5, critDamage: 12, expBonus: 5 } },
    ],
  },
};

export function getCatalogItemsForSlot(category, slotKey) {
  const catMap = DEFAULT_SLOT_ITEMS[category];
  if (!catMap) return [];
  if (catMap[slotKey]) return catMap[slotKey];
  if (catMap.default) {
    return catMap.default.map((item) => ({
      ...item,
      id: `${item.id}_${slotKey}`,
    }));
  }
  return [];
}
