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

export const PET_SLOT = { key: 'pet', label: 'Pet' };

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
];

/**
 * Catálogo base de equipamentos por categoria/slot.
 * Estrutura pronta para receber a lista oficial completa e os atributos para o cálculo de Ataque Total.
 */
export const DEFAULT_SLOT_ITEMS = {
  equipment: {
    elmo: [
      { id: 'eq_elmo_void', name: 'Elmo do Vazio (Void)', tier: 'Endgame', stats: { attack: 0, defense: 0, hp: 0 } },
      { id: 'eq_elmo_berkas', name: 'Elmo de Berkas', tier: 'Lendário', stats: { attack: 0, defense: 0, hp: 0 } },
      { id: 'eq_elmo_tid', name: 'Elmo de Tiamat / TID', tier: 'Épico', stats: { attack: 0, defense: 0, hp: 0 } },
    ],
    cota: [
      { id: 'eq_cota_void', name: 'Cota do Vazio (Void)', tier: 'Endgame', stats: { attack: 0, defense: 0, hp: 0 } },
      { id: 'eq_cota_berkas', name: 'Cota de Berkas', tier: 'Lendário', stats: { attack: 0, defense: 0, hp: 0 } },
      { id: 'eq_cota_tid', name: 'Cota de Tiamat / TID', tier: 'Épico', stats: { attack: 0, defense: 0, hp: 0 } },
    ],
    calca: [
      { id: 'eq_calca_void', name: 'Calça do Vazio (Void)', tier: 'Endgame', stats: { attack: 0, defense: 0, hp: 0 } },
      { id: 'eq_calca_berkas', name: 'Calça de Berkas', tier: 'Lendário', stats: { attack: 0, defense: 0, hp: 0 } },
      { id: 'eq_calca_tid', name: 'Calça de Tiamat / TID', tier: 'Épico', stats: { attack: 0, defense: 0, hp: 0 } },
    ],
    luva: [
      { id: 'eq_luva_void', name: 'Luva do Vazio (Void)', tier: 'Endgame', stats: { attack: 0, defense: 0, hp: 0 } },
      { id: 'eq_luva_berkas', name: 'Luva de Berkas', tier: 'Lendário', stats: { attack: 0, defense: 0, hp: 0 } },
      { id: 'eq_luva_tid', name: 'Luva de Tiamat / TID', tier: 'Épico', stats: { attack: 0, defense: 0, hp: 0 } },
    ],
    bota: [
      { id: 'eq_bota_void', name: 'Bota do Vazio (Void)', tier: 'Endgame', stats: { attack: 0, defense: 0, hp: 0 } },
      { id: 'eq_bota_berkas', name: 'Bota de Berkas', tier: 'Lendário', stats: { attack: 0, defense: 0, hp: 0 } },
      { id: 'eq_bota_tid', name: 'Bota de Tiamat / TID', tier: 'Épico', stats: { attack: 0, defense: 0, hp: 0 } },
    ],
    capa: [
      { id: 'eq_capa_void', name: 'Capa do Vazio (Void)', tier: 'Endgame', stats: { attack: 0, defense: 0, hp: 0 } },
      { id: 'eq_capa_berkas', name: 'Capa de Berkas', tier: 'Lendário', stats: { attack: 0, defense: 0, hp: 0 } },
      { id: 'eq_capa_tid', name: 'Capa de Tiamat / TID', tier: 'Épico', stats: { attack: 0, defense: 0, hp: 0 } },
    ],
    arma: [
      { id: 'eq_arma_void', name: 'Arma do Vazio (Void)', tier: 'Endgame', stats: { attack: 0, defense: 0, hp: 0 } },
      { id: 'eq_arma_berkas', name: 'Arma de Berkas', tier: 'Lendário', stats: { attack: 0, defense: 0, hp: 0 } },
      { id: 'eq_arma_tid', name: 'Arma de Tiamat / TID', tier: 'Épico', stats: { attack: 0, defense: 0, hp: 0 } },
    ],
    diadema: [
      { id: 'eq_diadema_void', name: 'Diadema do Vazio (Void)', tier: 'Endgame', stats: { attack: 0 } },
      { id: 'eq_diadema_harkyon', name: 'Diadema de Harkyon', tier: 'Lendário', stats: { attack: 0 } },
    ],
    mascara: [
      { id: 'eq_mascara_void', name: 'Máscara do Vazio (Void)', tier: 'Endgame', stats: { attack: 0 } },
      { id: 'eq_mascara_harkyon', name: 'Máscara de Harkyon', tier: 'Lendário', stats: { attack: 0 } },
    ],
    asas: [
      { id: 'eq_asas_void', name: 'Asas do Vazio (Void)', tier: 'Endgame', stats: { attack: 0 } },
      { id: 'eq_asas_harkyon', name: 'Asas de Harkyon', tier: 'Lendário', stats: { attack: 0 } },
    ],
    facas: [
      { id: 'eq_facas_void', name: 'Facas do Vazio (Void)', tier: 'Endgame', stats: { attack: 0 } },
      { id: 'eq_facas_harkyon', name: 'Facas de Harkyon', tier: 'Lendário', stats: { attack: 0 } },
    ],
    escudos: [
      { id: 'eq_escudos_void', name: 'Escudos do Vazio (Void)', tier: 'Endgame', stats: { attack: 0 } },
      { id: 'eq_escudos_harkyon', name: 'Escudos de Harkyon', tier: 'Lendário', stats: { attack: 0 } },
    ],
    anel: [
      { id: 'eq_anel_harkyon', name: 'Anel de Harkyon', tier: 'Endgame', stats: { attack: 0 } },
      { id: 'eq_anel_gaia', name: 'Anel de Gaia', tier: 'Lendário', stats: { attack: 0 } },
    ],
    colar: [
      { id: 'eq_colar_cash', name: 'Colar +9 (Cash / Evento)', tier: 'Lendário', stats: { attack: 0 } },
      { id: 'eq_colar_gp', name: 'Colar do Vento +9', tier: 'Comum', stats: { attack: 0 } },
    ],
    tornozeleira: [
      { id: 'eq_tornozeleira_real', name: 'Tornozeleira Real +9', tier: 'Lendário', stats: { attack: 0 } },
      { id: 'eq_tornozeleira_magica', name: 'Tornozeleira Mágica +9', tier: 'Épico', stats: { attack: 0 } },
    ],
    brinco: [
      { id: 'eq_brinco_caos', name: 'Brinco do Caos', tier: 'Endgame', stats: { attack: 0 } },
      { id: 'eq_brinco_lendario', name: 'Brinco Lendário (Fornalha / Altar)', tier: 'Lendário', stats: { attack: 0 } },
    ],
    piercing: [
      { id: 'eq_piercing_caos', name: 'Piercing do Caos', tier: 'Endgame', stats: { attack: 0 } },
      { id: 'eq_piercing_lendario', name: 'Piercing Lendário (Torre)', tier: 'Lendário', stats: { attack: 0 } },
    ],
  },
  visual: {
    default: [
      { id: 'vis_sr_endgame', name: 'Visual SR (Sistema de Recompensas)', tier: 'SR', stats: {} },
      { id: 'vis_evento', name: 'Visual de Evento', tier: 'Evento', stats: {} },
      { id: 'vis_loja', name: 'Visual de Loja', tier: 'Visual', stats: {} },
    ],
  },
  pet: {
    pet: [
      { id: 'pet_sirius', name: 'Sirius', tier: 'Endgame', stats: {} },
      { id: 'pet_sirioth', name: 'Sirioth', tier: 'Endgame', stats: {} },
      { id: 'pet_rurion', name: 'Rurion', tier: 'Lendário', stats: {} },
      { id: 'pet_chester', name: 'Chester', tier: 'Lendário', stats: {} },
      { id: 'pet_selion', name: 'Selion', tier: 'Lendário', stats: {} },
    ],
  },
  runes: {
    default: [
      { id: 'rune_raiva', name: 'Runa da Raiva', tier: 'Endgame', stats: {} },
      { id: 'rune_furia', name: 'Runa da Fúria', tier: 'Lendário', stats: {} },
      { id: 'rune_resistencia', name: 'Runa da Resistência', tier: 'Lendário', stats: {} },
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
