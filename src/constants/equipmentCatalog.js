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
      { id: 'eq_elmo_void', name: 'Elmo do Observador do Vazio', level: 85, tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { defense: 914 } },
      { id: 'eq_elmo_berkas', name: 'Elmo do Verdadeiro Dragão de Ferro', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { defense: 887 } },
      { id: 'eq_elmo_berkas_epico', name: 'Elmo do Dragão de Ferro', level: 83, tier: 'Épico', rarity: 'epico', setId: 'dragao_ferro', stats: { defense: 767 } },
      { id: 'eq_elmo_berkas_raro', name: 'Elmo do Dragão de Ferro (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1600, defense: 960, hp: 720, critChance: 3.2, critDamage: 12, specialAttack: 450 } },
      { id: 'eq_elmo_guardiao', name: 'Elmo dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { defense: 860 } },
      { id: 'eq_elmo_fenix', name: 'Elmo da Fênix Fantasma', level: 80, tier: 'Épico', rarity: 'epico', stats: { defense: 810 } },
    ],
    cota: [
      { id: 'eq_cota_void', name: 'Cota do Observador do Vazio', level: 85, tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { hp: 1066 } },
      { id: 'eq_cota_berkas', name: 'Cota do Verdadeiro Dragão de Ferro', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { defense: 1034 } },
      { id: 'eq_cota_berkas_epico', name: 'Cota do Dragão de Ferro', level: 83, tier: 'Épico', rarity: 'epico', setId: 'dragao_ferro', stats: { defense: 977 } },
      { id: 'eq_cota_berkas_raro', name: 'Cota do Dragão de Ferro (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1850, defense: 1300, hp: 950, critChance: 3.0, critDamage: 14, specialAttack: 520, mpRecovery: 3 } },
      // TODO: aguardando print oficial de atributos base (Cota dos Guardiões Dimensionais)
      { id: 'eq_cota_guardiao', name: 'Cota dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { attack: 2050, defense: 1450, hp: 1050, critChance: 3.2, critDamage: 16, specialAttack: 580 } },
      { id: 'eq_cota_fenix', name: 'Cota da Fênix Fantasma', level: 80, tier: 'Épico', rarity: 'epico', stats: { defense: 945 } },
    ],
    calca: [
      { id: 'eq_calca_void', name: 'Calças do Observador do Vazio', level: 85, tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { hp: 1066 } },
      { id: 'eq_calca_berkas', name: 'Calças do Verdadeiro Dragão de Ferro', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { defense: 1034 } },
      { id: 'eq_calca_berkas_epico', name: 'Calças do Dragão de Ferro', level: 83, tier: 'Épico', rarity: 'epico', setId: 'dragao_ferro', stats: { defense: 977 } },
      { id: 'eq_calca_berkas_raro', name: 'Calças do Dragão de Ferro (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1750, defense: 1150, hp: 840, critChance: 2.8, critDamage: 13, specialAttack: 480 } },
      // TODO: aguardando print oficial de atributos base (Calças dos Guardiões Dimensionais)
      { id: 'eq_calca_guardiao', name: 'Calças dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { attack: 1900, defense: 1250, hp: 920, critChance: 3.0, critDamage: 15, specialAttack: 520 } },
      { id: 'eq_calca_fenix', name: 'Calças da Fênix Fantasma', level: 80, tier: 'Épico', rarity: 'epico', stats: { defense: 945 } },
    ],
    luva: [
      { id: 'eq_luva_void', name: 'Luvas do Absoluto do Vazio', level: 85, tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 1776 } },
      { id: 'eq_luva_berkas', name: 'Luvas do Verdadeiro Dragão de Ferro', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 1478 } },
      { id: 'eq_luva_berkas_epico', name: 'Luvas do Dragão de Ferro', level: 83, tier: 'Épico', rarity: 'epico', setId: 'dragao_ferro', stats: { attack: 1163 } },
      { id: 'eq_luva_berkas_raro', name: 'Luvas do Dragão de Ferro (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 2100, defense: 720, hp: 560, critChance: 4.2, critDamage: 18, specialAttack: 600 } },
      { id: 'eq_luva_guardiao', name: 'Luvas dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { attack: 1194 } },
      { id: 'eq_luva_fenix', name: 'Luvas da Fênix Fantasma', level: 80, tier: 'Épico', rarity: 'epico', stats: { attack: 1125 } },
    ],
    bota: [
      { id: 'eq_bota_void', name: 'Sapatos do Absoluto do Vazio', level: 85, tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { hp: 1269 } },
      { id: 'eq_bota_berkas', name: 'Sapatos do Verdadeiro Dragão de Ferro', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { hp: 1231 } },
      { id: 'eq_bota_berkas_epico', name: 'Sapatos do Dragão de Ferro', level: 83, tier: 'Épico', rarity: 'epico', setId: 'dragao_ferro', stats: { hp: 930 } },
      { id: 'eq_bota_berkas_raro', name: 'Sapatos do Dragão de Ferro (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1480, defense: 880, hp: 680, critChance: 2.5, critDamage: 11, mpRecovery: 4 } },
      // TODO: aguardando print oficial de atributos base (Sapatos dos Guardiões Dimensionais)
      { id: 'eq_bota_guardiao', name: 'Sapatos dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { attack: 1600, defense: 980, hp: 760, critChance: 2.8, critDamage: 13, mpRecovery: 5 } },
      { id: 'eq_bota_fenix', name: 'Botas da Fênix Fantasma', level: 80, tier: 'Épico', rarity: 'epico', stats: { hp: 675 } },
    ],
    capa: [
      { id: 'eq_capa_void', name: 'Capa do Absoluto do Vazio', level: 85, tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { hp: 1015 } },
      { id: 'eq_capa_berkas', name: 'Capa do Verdadeiro Dragão de Ferro', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { hp: 985 } },
      { id: 'eq_capa_berkas_epico', name: 'Capa do Dragão de Ferro', level: 83, tier: 'Épico', rarity: 'epico', setId: 'dragao_ferro', stats: { hp: 930 } },
      { id: 'eq_capa_berkas_raro', name: 'Capa do Dragão de Ferro (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1550, defense: 1000, hp: 760, critChance: 2.5, critDamage: 12 } },
      { id: 'eq_capa_guardiao', name: 'Capa dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { hp: 955 } },
      { id: 'eq_capa_fenix', name: 'Capa da Fênix Fantasma', level: 80, tier: 'Épico', rarity: 'epico', stats: { hp: 900 } },
    ],
    arma: [
      { id: 'eq_arma_void', name: 'Arma do Devorador do Vazio', level: 85, tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 3553 } },
      { id: 'eq_arma_berkas', name: 'Arma do Verdadeiro Dragão de Ferro', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 3448 } },
      { id: 'eq_arma_berkas_epico', name: 'Arma do Dragão de Ferro', level: 83, tier: 'Épico', rarity: 'epico', setId: 'dragao_ferro', stats: { attack: 3255 } },
      { id: 'eq_arma_berkas_raro', name: 'Arma do Dragão de Ferro (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 4800, specialAttack: 1600, critChance: 6.0, critDamage: 25, hellSpearChance: 3, hellSpearDamage: 180 } },
      { id: 'eq_arma_fenix', name: 'Arma da Fênix Fantasma', level: 80, tier: 'Épico', rarity: 'epico', stats: { attack: 3150 } },
    ],
    diadema: [
      { id: 'eq_diadema_void', name: 'Diadema do Exterminador do Vazio', level: 85, tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { defense: 217, hp: 326 } },
      { id: 'eq_diadema_berkas', name: 'Diadema do Verdadeiro Dragão de Ferro', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { defense: 197, hp: 296 } },
      { id: 'eq_diadema_berkas_epico', name: 'Diadema do Dragão de Ferro', level: 83, tier: 'Épico', rarity: 'epico', setId: 'dragao_ferro', stats: { defense: 186, hp: 279 } },
      { id: 'eq_diadema_berkas_raro', name: 'Diadema do Dragão de Ferro (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1320, specialAttack: 450, critChance: 2.5, critDamage: 11 } },
      { id: 'eq_diadema_guardiao', name: 'Diadema dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { defense: 191, hp: 287 } },
      { id: 'eq_diadema_fenix', name: 'Diadema da Fênix Fantasma', level: 82, tier: 'Épico', rarity: 'epico', stats: { defense: 185, hp: 278 } },
    ],
    mascara: [
      { id: 'eq_mascara_void', name: 'Máscara do Exterminador do Vazio', level: 85, tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { defense: 326, hp: 326 } },
      { id: 'eq_mascara_berkas', name: 'Máscara do Verdadeiro Dragão de Ferro', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { defense: 296, hp: 197 } },
      { id: 'eq_mascara_berkas_epico', name: 'Máscara do Dragão de Ferro', level: 83, tier: 'Épico', rarity: 'epico', setId: 'dragao_ferro', stats: { defense: 279, hp: 186 } },
      { id: 'eq_mascara_berkas_raro', name: 'Máscara do Dragão de Ferro (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1250, specialAttack: 410, critChance: 2.3, critDamage: 10 } },
      { id: 'eq_mascara_guardiao', name: 'Máscara dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { defense: 287, hp: 191 } },
    ],
    asas: [
      { id: 'eq_asas_void', name: 'Asas do Exterminador do Vazio', level: 85, tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 271, defense: 271 } },
      { id: 'eq_asas_berkas', name: 'Asas do Verdadeiro Dragão de Ferro', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 246, defense: 246 } },
      { id: 'eq_asas_berkas_epico', name: 'Asas do Dragão de Ferro', level: 83, tier: 'Épico', rarity: 'epico', setId: 'dragao_ferro', stats: { attack: 233, defense: 233 } },
      { id: 'eq_asas_berkas_raro', name: 'Asas do Dragão de Ferro (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1500, specialAttack: 520, critChance: 2.8, critDamage: 12 } },
      { id: 'eq_asas_guardiao', name: 'Asas dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { attack: 239, defense: 239 } },
      { id: 'eq_asas_fenix', name: 'Asas da Fênix Fantasma', level: 82, tier: 'Épico', rarity: 'epico', stats: { attack: 231, defense: 231 } },
    ],
    facas: [
      { id: 'eq_facas_void', name: 'Facas do Exterminador do Vazio', level: 85, tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 217, defense: 326 } },
      { id: 'eq_facas_berkas', name: 'Facas do Verdadeiro Dragão de Ferro', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 197, defense: 296 } },
      { id: 'eq_facas_berkas_epico', name: 'Facas do Dragão de Ferro', level: 83, tier: 'Épico', rarity: 'epico', setId: 'dragao_ferro', stats: { attack: 186, defense: 279 } },
      { id: 'eq_facas_berkas_raro', name: 'Facas do Dragão de Ferro (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1400, specialAttack: 450, critChance: 2.5, critDamage: 11 } },
      { id: 'eq_facas_guardiao', name: 'Facas dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { attack: 191, defense: 287 } },
      { id: 'eq_facas_fenix', name: 'Facas da Fênix Fantasma', level: 82, tier: 'Épico', rarity: 'epico', stats: { attack: 185, defense: 278 } },
    ],
    escudos: [
      { id: 'eq_escudos_void', name: 'Escudos do Exterminador do Vazio', level: 85, tier: 'Ancestral', rarity: 'ancestral', setId: 'void', stats: { attack: 380, hp: 163 } },
      { id: 'eq_escudos_berkas', name: 'Escudos do Verdadeiro Dragão de Ferro', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'tid', stats: { attack: 345, hp: 148 } },
      { id: 'eq_escudos_berkas_epico', name: 'Escudos do Dragão de Ferro', level: 83, tier: 'Épico', rarity: 'epico', setId: 'dragao_ferro', stats: { attack: 326, hp: 140 } },
      { id: 'eq_escudos_berkas_raro', name: 'Escudos do Dragão de Ferro (Raro)', tier: 'Raro', rarity: 'raro', setId: 'tid', stats: { attack: 1280, defense: 900, hp: 680, critChance: 2.2, critDamage: 10 } },
      { id: 'eq_escudos_guardiao', name: 'Escudos dos Guardiões Dimensionais', level: 85, tier: 'Épico', rarity: 'epico', setId: 'guardioes', stats: { attack: 334, hp: 143 } },
      { id: 'eq_escudos_fenix', name: 'Escudos da Fênix Fantasma', level: 82, tier: 'Épico', rarity: 'epico', stats: { attack: 324, hp: 139 } },
    ],
    anel: [
      { id: 'eq_anel_ciclo_infinito', name: 'Anel do Ciclo Infinito', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_do_ciclo%20infinito.webp', stats: { attack: 370, defense: 540, hp: 270 } },
      { id: 'eq_anel_promessa_iii', name: 'Promessa Incumprível (III)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/promessa_incumprivel_iii.webp', stats: { attack: 340, defense: 510, hp: 240 } },
      { id: 'eq_anel_promessa_ii', name: 'Promessa Incumprível (II)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/promessa_incumprivel_ii.webp', stats: { attack: 280, defense: 450, hp: 180 } },
      { id: 'eq_anel_promessa_i', name: 'Promessa Incumprível (I)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/promessa_incumprivel_i.webp', stats: { attack: 220, defense: 390, hp: 120 } },
      { id: 'eq_anel_infinito_brilhante_iii', name: 'Anel do Infinito Brilhante (III)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_do_infinito_brilhante_iii.webp', stats: { attack: 310, defense: 480, hp: 210 } },
      { id: 'eq_anel_infinito_brilhante_ii', name: 'Anel do Infinito Brilhante (II)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_do_infinito_brilhante_ii.webp', stats: { attack: 250, defense: 420, hp: 150 } },
      { id: 'eq_anel_infinito_brilhante_i', name: 'Anel do Infinito Brilhante (I)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_do_infinito_brilhante_i.webp', stats: { attack: 190, defense: 360, hp: 90 } },
      { id: 'eq_anel_infinito_forjado_iii', name: 'Anel do Infinito Forjado (III)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_do_infinito_forjado_iii.webp', stats: { attack: 290, defense: 460, hp: 190 } },
      { id: 'eq_anel_infinito_forjado_ii', name: 'Anel do Infinito Forjado (II)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_do_infinito_forjado_ii.webp', stats: { attack: 230, defense: 400, hp: 130 } },
      { id: 'eq_anel_infinito_forjado_i', name: 'Anel do Infinito Forjado (I)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_do_infinito_forjado_i.webp', stats: { attack: 170, defense: 340, hp: 70 } },
      { id: 'eq_anel_infinito_esmaecido_iii', name: 'Anel do Infinito Esmaecido (III)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_do_infinito_esmaecido_iii.webp', stats: { attack: 270, defense: 440, hp: 170 } },
      { id: 'eq_anel_infinito_esmaecido_ii', name: 'Anel do Infinito Esmaecido (II)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_do_infinito_esmaecido_ii.webp', stats: { attack: 210, defense: 380, hp: 110 } },
      { id: 'eq_anel_infinito_esmaecido_i', name: 'Anel do Infinito Esmaecido (I)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_do_infinito_esmaecido_i.webp', stats: { attack: 150, defense: 320, hp: 50 } },
      { id: 'eq_anel_dimensao_brilhante_iii', name: 'Anel da Dimensão Brilhante (III)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_da_dimensao_brilhante_iii.webp', stats: { attack: 260, defense: 430, hp: 160 } },
      { id: 'eq_anel_dimensao_brilhante_ii', name: 'Anel da Dimensão Brilhante (II)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_da_dimensao_brilhante_ii.webp', stats: {} },
      { id: 'eq_anel_dimensao_brilhante_i', name: 'Anel da Dimensão Brilhante (I)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_da_dimensao_brilhante_i.webp', stats: { attack: 140, defense: 310, hp: 40 } },
      { id: 'eq_anel_dimensao_forjado_iii', name: 'Anel da Dimensão Forjado (III)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_da_dimensao_forjado_iii.webp', stats: {} },
      { id: 'eq_anel_dimensao_forjado_ii', name: 'Anel da Dimensão Forjado (II)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_da_dimensao_forjado_ii.webp', stats: {} },
      { id: 'eq_anel_dimensao_forjado_i', name: 'Anel da Dimensão Forjado (I)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_da_dimensao_forjado_i.webp', stats: {} },
      { id: 'eq_anel_dimensao_esmaecido_iii', name: 'Anel da Dimensão Esmaecido (III)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_da_dimensao_esmaecido_iii.webp', stats: {} },
      { id: 'eq_anel_dimensao_esmaecido_ii', name: 'Anel da Dimensão Esmaecido (II)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_da_dimensao_esmaecido_ii.webp', stats: {} },
      { id: 'eq_anel_dimensao_esmaecido_i', name: 'Anel da Dimensão Esmaecido (I)', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'anel/anel_da_dimensao_esmaecido_i.webp', stats: {} },
      { id: 'eq_anel_harkyon', name: 'Anel de Harkyon', level: 65, tier: 'Lendário', rarity: 'lendario', setId: 'superador_julgamentos', image: 'anel/anel_de_harkyon.webp', stats: { attack: 130, defense: 300, hp: 30 } },
    ],
    colar: [
      {
        id: 'eq_colar_julgamento_radiante',
        name: 'Colar do Julgamento Radiante (Chamas Infernais)',
        level: 90,
        tier: 'Raro',
        rarity: 'raro',
        fixedProperties: true,
        stats: { attack: 600, hp: 25 },
        properties: [
          { key: 'critDamage', value: 2.0 },
          { key: 'contaminationResist', value: 1.5 },
        ],
      },
      {
        id: 'eq_colar_cash',
        name: 'Colar de Cash / Evento (+9)',
        level: 0,
        tier: 'Épico',
        rarity: 'epico',
        noProperties: true,
        stats: { attack: 595 },
      },
      {
        id: 'eq_colar_gp',
        name: 'Colar do Vento (+9)',
        level: 0,
        tier: 'Normal',
        rarity: 'raro',
        noProperties: true,
        stats: { attack: 505 },
      },
    ],
    tornozeleira: [
      {
        id: 'eq_tornozeleira_espinhos_apocalipse',
        name: 'Tornozeleira de Espinhos da Escuridão (Apocalipse)',
        level: 90,
        tier: 'Lendário',
        rarity: 'lendario',
        image: 'tornozeleira/tornozeleira_de_espinhos_da_escuridao_apocalipse.webp',
        fixedProperties: true,
        stats: { attack: 100, defense: 610 },
        properties: [
          { key: 'critChance', value: 2.5 },
          { key: 'contaminationResist', value: 2.0 },
        ],
      },
      {
        id: 'eq_tornozeleira_espinhos_escuridao',
        name: 'Tornozeleira de Espinhos da Escuridão (Escuridão)',
        level: 90,
        tier: 'Lendário',
        rarity: 'lendario',
        image: 'tornozeleira/tornozeleira_de_espinhos_da_escuridao_escuridao.webp',
        fixedProperties: true,
        stats: { attack: 100, defense: 610 },
        properties: [
          { key: 'critChance', value: 2.0 },
          { key: 'contaminationResist', value: 2.0 },
        ],
      },
      {
        id: 'eq_tornozeleira_espinhos_consolacao',
        name: 'Tornozeleira de Espinhos da Escuridão (Consolação)',
        level: 87,
        tier: 'Épico',
        rarity: 'epico',
        image: 'tornozeleira/tornozeleira_de_espinhos_da_escuridao_consolacao.webp',
        fixedProperties: true,
        stats: { attack: 50, defense: 580 },
        properties: [
          { key: 'critChance', value: 1.5 },
          { key: 'contaminationResist', value: 2.0 },
        ],
      },
      {
        id: 'eq_tornozeleira_espinhos_harmonia',
        name: 'Tornozeleira de Espinhos da Escuridão (Harmonia)',
        level: 87,
        tier: 'Épico',
        rarity: 'epico',
        image: 'tornozeleira/tornozeleira_de_espinhos_da_escuridao_harmonia.webp',
        fixedProperties: true,
        stats: { attack: 50, defense: 580 },
        properties: [
          { key: 'critChance', value: 1.0 },
          { key: 'contaminationResist', value: 1.75 },
        ],
      },
      {
        id: 'eq_tornozeleira_espinhos_eternidade',
        name: 'Tornozeleira de Espinhos da Escuridão (Eternidade)',
        level: 85,
        tier: 'Raro',
        rarity: 'raro',
        image: 'tornozeleira/tornozeleira_de_espinhos_da_escuridao_eternidade.webp',
        fixedProperties: true,
        stats: { attack: 25, defense: 550 },
        properties: [
          { key: 'critChance', value: 0.5 },
          { key: 'contaminationResist', value: 1.5 },
        ],
      },
      {
        id: 'eq_tornozeleira_zoro',
        name: 'Tornozeleira Defensiva do Zoro (+9)',
        level: 0,
        tier: 'Lendário',
        rarity: 'lendario',
        noProperties: true,
        stats: { defense: 501 },
      },
      {
        id: 'eq_tornozeleira_defensiva',
        name: 'Tornozeleira Defensiva (+9)',
        level: 0,
        tier: 'Normal',
        rarity: 'raro',
        noProperties: true,
        stats: { defense: 391 },
      },
    ],
    brinco: [
      { id: 'eq_brinco_outro_mundo_caos', name: 'Brincos do Outro Mundo do Caos', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'caos_desordem', image: 'brinco/brincos_do_outro_mundo_do_caos.webp', stats: { attack: 177, defense: 177, hp: 236 } },
      { id: 'eq_brinco_dimensao_perfeita', name: 'Brincos da Dimensão Perfeita', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'dimensao_perfeita', image: 'brinco/brinco_dos_guardioes_dimensionais_lendario.webp', stats: { attack: 177, defense: 177, hp: 236 } },
      { id: 'eq_brinco_outro_mundo_ordem', name: 'Brincos do Outro Mundo da Ordem', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'brinco/brincos_do_outro_mundo_da_ordem.webp', stats: { attack: 177, defense: 177, hp: 236 } },
      { id: 'eq_brinco_dimensao_completa', name: 'Brincos da Dimensão Completa', level: 85, tier: 'Épico', rarity: 'epico', setId: 'dimensao_completa', image: 'brinco/brinco_dos_guardioes_dimensionais_epico.webp', stats: { attack: 172, defense: 172, hp: 229 } },
      { id: 'eq_brinco_fenix', name: 'Brincos da Fênix Fantasma', level: 80, tier: 'Lendário', rarity: 'lendario', image: 'brinco/brincos_da_fenix_fantasma.webp', stats: { attack: 167, defense: 167, hp: 223 } },
      { id: 'eq_brinco_chamas', name: 'Brincos das Chamas', level: 55, tier: 'Épico', rarity: 'epico', image: 'brinco/brinco_das_chamas.webp', stats: { attack: 128, defense: 128, hp: 130, expBonus: 5 } },
      { id: 'eq_brinco_gnosis', name: 'Brinco de Gnosis', level: 50, tier: 'Épico', rarity: 'epico', image: 'brinco/brinco_de_gnosis.webp', stats: { attack: 113, defense: 113, hp: 114, expBonus: 5 } },
      // TODO: aguardando prints oficiais (Dimensão Enfraquecida Raro e Harkyon)
      { id: 'eq_brinco_guardioes_raro', name: 'Brincos da Dimensão Enfraquecida', level: 85, tier: 'Raro', rarity: 'raro', setId: 'dimensao_enfraquecida', image: 'brinco/brinco_dos_guardioes_dimensionais_raro.webp', stats: {} },
      { id: 'eq_brinco_harkyon', name: 'Brincos Gloriosos do Harkyon', level: 65, tier: 'Lendário', rarity: 'lendario', setId: 'superador_julgamentos', image: 'brinco/brincos_do_harkyon.webp', stats: {} },
    ],
    piercing: [
      { id: 'eq_piercing_outro_mundo_caos', name: 'Piercing do Outro Mundo do Caos', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'caos_desordem', image: 'brinco/piercing_do_outro_mundo_do_caos.webp', stats: { attack: 177, defense: 177, hp: 236 } },
      { id: 'eq_piercing_dimensao_perfeita', name: 'Piercing da Dimensão Perfeita', level: 85, tier: 'Lendário', rarity: 'lendario', setId: 'dimensao_perfeita', image: 'brinco/piercing_dos_guardioes_dimensionais_lendario.webp', stats: { attack: 177, defense: 177, hp: 236 } },
      { id: 'eq_piercing_outro_mundo_ordem', name: 'Piercing do Outro Mundo da Ordem', level: 85, tier: 'Lendário', rarity: 'lendario', image: 'brinco/piercing_do_outro_mundo_da_ordem.webp', stats: { attack: 177, defense: 177, hp: 236 } },
      { id: 'eq_piercing_dimensao_completa', name: 'Piercing da Dimensão Completa', level: 85, tier: 'Épico', rarity: 'epico', setId: 'dimensao_completa', image: 'brinco/piercing_dos_guardioes_dimensionais_epico.webp', stats: { attack: 172, defense: 172, hp: 229 } },
      // TODO: aguardando print oficial (Piercing da Dimensão Enfraquecida)
      { id: 'eq_piercing_guardioes_raro', name: 'Piercing da Dimensão Enfraquecida', level: 85, tier: 'Raro', rarity: 'raro', setId: 'dimensao_enfraquecida', image: 'brinco/piercing_dos_guardioes_dimensionais_raro.webp', stats: {} },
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

/**
 * Presets de Pacotes Completos para equipar em 1 clique na aba Personagens.
 * Cada preset mapeia um sufixo de ID presente em DEFAULT_SLOT_ITEMS.equipment.
 */
const PRESET_SLOT_KEYS = [
  'elmo',
  'cota',
  'calca',
  'luva',
  'bota',
  'capa',
  'arma',
  'diadema',
  'mascara',
  'asas',
  'facas',
  'escudos',
];

export const EQUIPMENT_SET_PRESETS = [
  {
    id: 'void',
    name: 'Desafiante do Vazio',
    rarity: 'ancestral',
    tier: 'Ancestral',
    suffix: '_void',
    pieceCount: 12,
    description: 'Armadura + Arma + Acessórios do Vazio (12 peças)',
  },
  {
    id: 'tid',
    name: 'Verdadeiro Dragão de Ferro',
    rarity: 'lendario',
    tier: 'Lendário',
    suffix: '_berkas',
    pieceCount: 12,
    description: 'Berkas Lendário LV 85 completo (12 peças)',
  },
  {
    id: 'dragao_ferro',
    name: 'Dragão de Ferro',
    rarity: 'epico',
    tier: 'Épico',
    suffix: '_berkas_epico',
    pieceCount: 12,
    description: 'Berkas Épico LV 83 completo (12 peças)',
  },
  {
    id: 'guardioes',
    name: 'Guardiões Dimensionais',
    rarity: 'epico',
    tier: 'Épico',
    suffix: '_guardiao',
    pieceCount: 11,
    description: 'Pacote Guardiões LV 85 (11 peças, sem arma)',
  },
  {
    id: 'fenix',
    name: 'Fênix Fantasma',
    rarity: 'epico',
    tier: 'Épico',
    suffix: '_fenix',
    pieceCount: 11,
    description: 'Pacote Fênix Fantasma LV 80/82 (11 peças, sem máscara)',
  },
];

export function getEquipmentPresetItems(presetId) {
  const preset = EQUIPMENT_SET_PRESETS.find((p) => p.id === presetId);
  if (!preset) return {};
  const result = {};
  for (const slotKey of PRESET_SLOT_KEYS) {
    const slotList = DEFAULT_SLOT_ITEMS.equipment[slotKey] || [];
    const expectedId = `eq_${slotKey}${preset.suffix}`;
    const found = slotList.find((item) => item.id === expectedId);
    if (found) {
      result[slotKey] = found;
    }
  }
  return result;
}

/**
 * Mapeia Brincos/Piercings da Dimensão Perfeita (Lendário) e Outro Mundo do Caos
 * para os checkboxes correspondentes na aba Brincos/Marcos (milestones).
 */
export function getEarringMilestoneKey(slotKey, item) {
  if (!item || typeof item !== 'object') return null;
  const id = (item.id || '').toLowerCase();
  const name = (item.name || '').toLowerCase();
  if (slotKey === 'brinco') {
    if (id === 'eq_brinco_outro_mundo_caos' || name.includes('outro mundo do caos')) {
      return 'brincosCaos';
    }
    if (id === 'eq_brinco_dimensao_perfeita' || name.includes('dimensão perfeita')) {
      return 'brincosLendarios';
    }
  }
  if (slotKey === 'piercing') {
    if (id === 'eq_piercing_outro_mundo_caos' || name.includes('outro mundo do caos')) {
      return 'piercingCaos';
    }
    if (id === 'eq_piercing_dimensao_perfeita' || name.includes('dimensão perfeita')) {
      return 'piercingLendarios';
    }
  }
  return null;
}
