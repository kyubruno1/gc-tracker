import { inferEquipmentRarity } from './equipmentSystem';

const SLOT_IMAGE_MAP = {
  elmo: {
    void: 'elmo/elmo_vazio.webp',
    berkas: 'elmo/elmo_berkas.webp',
    guardiao: 'elmo/elmo_guardiao.webp',
    fenix: 'elmo/elmo_fenix.webp',
  },
  cota: {
    void: 'cota/cota_vazio.webp',
    berkas: 'cota/cota_berkas.webp',
    guardiao: 'cota/cota_guardiao.webp',
    fenix: 'cota/cota_fenix.webp',
  },
  calca: {
    void: 'calca/calca_vazio.webp',
    berkas: 'calca/calcas_berkas.webp',
    guardiao: 'calca/calca_guardiao.webp',
    fenix: 'calca/calca_fenix.webp',
  },
  luva: {
    void: 'luvas/luvas_vazio.webp',
    berkas: 'luvas/luvas_berkas.webp',
    guardiao: 'luvas/luvas_guardiao.webp',
    fenix: 'luvas/luvas_fenix.webp',
  },
  bota: {
    void: 'bota/bota_vazio.webp',
    berkas: 'bota/bota_berkas.webp',
    guardiao: 'bota/bota_guardiao.webp',
    fenix: 'bota/botas_fenix.webp',
  },
  capa: {
    void: 'capa/capa_vazio.webp',
    berkas: 'capa/capa_berkas.webp',
    guardiao: 'capa/capa_guardiao.webp',
    fenix: 'capa/capa_fenix.webp',
  },
  diadema: {
    void: 'diadema/diadema_vazio.webp',
    berkas: 'diadema/diadema_berkas.webp',
    guardiao: 'diadema/diadema_guardiao.webp',
    fenix: 'diadema/diadema_fenix.webp',
  },
  mascara: {
    void: 'mascara/mascara_vazio.webp',
    berkas: 'mascara/mascara_berkas.webp',
    guardiao: 'mascara/mascara_guardiao.webp',
  },
  asas: {
    void: 'asas/asas_vazio.webp',
    berkas: 'asas/asas_berkas.webp',
    guardiao: 'asas/asas_guardiao.webp',
    fenix: 'asas/asas_fenix.webp',
  },
  facas: {
    void: 'facas/facas_vazio.webp',
    berkas: 'facas/facas_berkas.webp',
    guardiao: 'facas/facas_guardiao.webp',
    fenix: 'facas/facas_fenix.webp',
  },
  escudos: {
    void: 'escudos/escudos_vazio.webp',
    berkas: 'escudos/escudos_berkas.webp',
    guardiao: 'escudos/escudos_guardiao.webp',
    fenix: 'escudos/escudos_fenix.webp',
  },
};

// Personagens que possuem arquivo <id>1_vazio.webp em public/equipment/armas/
const CHARS_WITH_VOID_WEAPON_ART = new Set([
  'ai',
  'amy',
  'arme',
  'azin',
  'decane',
  'dio',
  'edel',
  'elesis',
  'holy',
  'iris',
  'jin',
  'kallia',
  'lass',
  'lin',
  'lire',
  'lupus',
  'mari',
  'rey',
  'ronan',
  'ryan',
  'sieghart',
  'uno',
  'veigas',
  'zero',
]);

function inferPackageKey(item) {
  if (!item || typeof item !== 'object') return null;
  const setId = (item.setId || '').toLowerCase();
  const id = (item.id || '').toLowerCase();
  const name = (item.name || '').toLowerCase();

  if (setId === 'void' || id.includes('_void') || name.includes('vazio') || name.includes('void')) {
    return 'void';
  }
  if (
    setId === 'tid' ||
    setId === 'dragao_ferro' ||
    id.includes('_berkas') ||
    id.includes('_tid') ||
    name.includes('berkas') ||
    name.includes('dragão de ferro') ||
    name.includes('dragao de ferro') ||
    name.includes('tiamat') ||
    name.includes('tid')
  ) {
    return 'berkas';
  }
  if (
    setId === 'guardioes' ||
    id.includes('_guardiao') ||
    name.includes('guardi')
  ) {
    return 'guardiao';
  }
  if (id.includes('_fenix') || name.includes('fênix') || name.includes('fenix')) {
    return 'fenix';
  }
  return null;
}

/**
 * Resolve o caminho da imagem do equipamento em public/equipment/
 * considerando slot, pacote (vazio, berkas, guardiao, fenix) e personagem (para armas).
 */
export function resolveEquipmentImageSrc(item, slotKey, characterId = 'elesis') {
  if (!item || typeof item !== 'object') return null;

  if (typeof item.image === 'string' && item.image) {
    if (item.image.startsWith('./') || item.image.startsWith('/')) return item.image;
    return `./equipment/${item.image}`;
  }
  if (slotKey === 'anel' && item.id === 'eq_anel_harkyon') {
    return './equipment/anel/anel_de_harkyon.webp';
  }

  const pkg = inferPackageKey(item);
  if (!pkg) return null;

  if (slotKey === 'arma') {
    if (pkg === 'void') {
      const charKey = CHARS_WITH_VOID_WEAPON_ART.has(characterId) ? characterId : 'elesis';
      return `./equipment/armas/${charKey}1_vazio.webp`;
    }
    if (pkg === 'berkas') return './equipment/armas/elesis1_berkas.webp';
    if (pkg === 'fenix') return './equipment/armas/elesis1_fenix.webp';
    return null;
  }

  const rel = SLOT_IMAGE_MAP[slotKey]?.[pkg];
  return rel ? `./equipment/${rel}` : null;
}

/**
 * Retorna a textura de fundo de raridade em public/ui/ para slots e lista do inventário.
 * Ancestral retorna null para manter o gradiente vermelho/rubi dedicado.
 */
export function getUiRarityFrameSrc(itemOrRarity, variant = 'slot') {
  const rarityId =
    typeof itemOrRarity === 'string' ? itemOrRarity : inferEquipmentRarity(itemOrRarity);
  const prefix = variant === 'inv' ? 'Inv_' : '';
  if (rarityId === 'raro' || rarityId === 'epico' || rarityId === 'lendario' || rarityId === 'normal') {
    return `./ui/${prefix}${rarityId}.webp`;
  }
  return null;
}
