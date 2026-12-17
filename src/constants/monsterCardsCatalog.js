import rawCards from './monsterCardsData.json';

export const CUSTOM_MONSTER_CARD_ID = '__custom__';

export const MONSTER_CARD_SLOT_GROUPS = {
  elmo: { id: 'elmo', label: 'Elmo', slots: ['elmo'] },
  cota_capa: { id: 'cota_capa', label: 'Cota / Capa', slots: ['cota', 'capa'] },
  calca_bota: { id: 'calca_bota', label: 'Calça / Bota', slots: ['calca', 'bota'] },
  arma_luva: { id: 'arma_luva', label: 'Arma / Luva', slots: ['arma', 'luva'] },
};

export function getCardSlotGroupForEquipmentSlot(slotKey) {
  for (const group of Object.values(MONSTER_CARD_SLOT_GROUPS)) {
    if (group.slots.includes(slotKey)) return group.id;
  }
  return '';
}

export function getCardSlotGroupLabel(slotGroupId) {
  return MONSTER_CARD_SLOT_GROUPS[slotGroupId]?.label || 'Todos / Sem slot';
}

export const MONSTER_CARDS_CATALOG = rawCards.map((c) => ({
  id: String(c.id),
  name: c.n,
  nameEn: c.en || '',
  origin: c.o || 'Desconhecido',
  slotGroup: c.sl || '',
  image: c.img || '',
  rarity: c.r || '',
  stats: Array.isArray(c.st) ? c.st.map((s) => ({ key: s.k, value: s.v })) : [],
}));

export const MONSTER_CARDS_BY_ID = Object.fromEntries(
  MONSTER_CARDS_CATALOG.map((c) => [c.id, c])
);

export function isCardCompatibleWithSlot(card, slotKey) {
  if (!card || !slotKey) return true;
  if (!card.slotGroup) return false;
  return card.slotGroup === getCardSlotGroupForEquipmentSlot(slotKey);
}
