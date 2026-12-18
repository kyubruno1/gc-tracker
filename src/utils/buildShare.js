import {
  ALL_AWAKENING_NODES,
  D1_TREE_NODES,
  D2_TREE_NODES,
} from '../constants/awakeningCatalog';
import { CHARACTERS } from '../constants/characters';
import { ALL_CHASE_NODES } from '../constants/chaseCatalog';
import {
  ALL_EQUIPMENT_SLOT_KEYS,
  ALL_VISUAL_SLOT_KEYS,
  getCatalogItemsForSlot,
} from '../constants/equipmentCatalog';
import {
  EQUIPMENT_PROPERTY_DEFS,
  canSlotHaveStoneAndCards,
  getStandardPropertyDefault,
  getStonePropertyPool,
} from '../constants/equipmentSystem';
import { MONSTER_CARDS_BY_ID, MONSTER_CARDS_CATALOG } from '../constants/monsterCardsCatalog';
import {
  RUNE_RARITY_LIST,
  RUNE_SETS,
  RUNE_STAT_CATALOG,
  RUNE_TIERS,
} from '../constants/runeCatalog';
import { TITLES_CATALOG } from '../constants/titlesCatalog';

/**
 * Codificação ultra-compacta e decodificação de build individual de personagem (Discord/chat).
 * - GCB3: empacotamento binário bit-a-bit por índice de catálogo + deflate-raw (~98–99% menor).
 * - GCB2: formato compacto JSON + deflate-raw (compatibilidade retroativa).
 * - GCB1: formato legado JSON base64 (compatibilidade retroativa).
 */

const PREFIX_V3 = 'GCB3:';
const PREFIX_V2 = 'GCB2:';
const PREFIX_V1 = 'GCB1:';

// ── Tabelas canônicas ordenadas para empacotamento binário (GCB3) ───────────
const TITLES_BY_ID = Object.fromEntries(TITLES_CATALOG.map((t) => [t.id, t]));
const TITLE_INDEX_BY_ID = new Map(TITLES_CATALOG.map((t, i) => [t.id, i]));
const CARD_INDEX_BY_ID = new Map(MONSTER_CARDS_CATALOG.map((c, i) => [c.id, i]));
const CHAR_INDEX_BY_ID = new Map(CHARACTERS.map((c, i) => [c.id, i]));

const EQ_PROP_KEYS = EQUIPMENT_PROPERTY_DEFS.map((d) => d.key);
const EQ_PROP_INDEX = new Map(EQ_PROP_KEYS.map((k, i) => [k, i]));

const RUNE_SET_IDS = RUNE_SETS.map((s) => s.id);
const RUNE_SET_INDEX = new Map(RUNE_SET_IDS.map((id, i) => [id, i]));

const RUNE_RARITY_KEYS = RUNE_RARITY_LIST.map((r) => (typeof r === 'string' ? r : r.key || r.id));
const RUNE_RARITY_INDEX = new Map(RUNE_RARITY_KEYS.map((k, i) => [k, i]));

const RUNE_TIER_IDS = RUNE_TIERS.map((t) => t.id);
const RUNE_TIER_INDEX = new Map(RUNE_TIER_IDS.map((id, i) => [id, i]));

const RUNE_STAT_KEYS = Object.keys(RUNE_STAT_CATALOG);
const RUNE_STAT_INDEX = new Map(RUNE_STAT_KEYS.map((k, i) => [k, i]));

const AWK_CORE_NODE_IDS = ALL_AWAKENING_NODES.filter((n) => n.isCore || n.coreType).map(
  (n) => n.id
);
const AWK_CORE_NODE_INDEX = new Map(AWK_CORE_NODE_IDS.map((id, i) => [id, i]));

const CHASE_NODE_IDS = ALL_CHASE_NODES.map((n) => n.key).filter(Boolean);

// ── BitWriter / BitReader (sem dependências externas) ───────────────────────
class BitWriter {
  constructor() {
    this.bytes = [];
    this.cur = 0;
    this.bitPos = 0;
  }

  writeBits(value, bits) {
    let v = value >>> 0;
    for (let i = bits - 1; i >= 0; i -= 1) {
      this.cur = (this.cur << 1) | ((v >>> i) & 1);
      this.bitPos += 1;
      if (this.bitPos === 8) {
        this.bytes.push(this.cur);
        this.cur = 0;
        this.bitPos = 0;
      }
    }
  }

  writeVarUint(value) {
    let v = Math.max(0, Math.round(Number(value) || 0));
    while (v >= 128) {
      this.writeBits((v & 0x7f) | 0x80, 8);
      v = Math.floor(v / 128);
    }
    this.writeBits(v & 0x7f, 8);
  }

  writeBytes(uint8) {
    this.alignByte();
    for (let i = 0; i < uint8.length; i += 1) {
      this.bytes.push(uint8[i]);
    }
  }

  alignByte() {
    if (this.bitPos > 0) {
      this.bytes.push(this.cur << (8 - this.bitPos));
      this.cur = 0;
      this.bitPos = 0;
    }
  }

  toUint8Array() {
    this.alignByte();
    return new Uint8Array(this.bytes);
  }
}

class BitReader {
  constructor(bytes) {
    this.bytes = bytes;
    this.byteIdx = 0;
    this.bitPos = 0;
  }

  readBits(bits) {
    let out = 0;
    for (let i = 0; i < bits; i += 1) {
      if (this.byteIdx >= this.bytes.length) {
        throw new Error('Código GCB3 truncado ou corrompido.');
      }
      const bit = (this.bytes[this.byteIdx] >>> (7 - this.bitPos)) & 1;
      out = (out << 1) | bit;
      this.bitPos += 1;
      if (this.bitPos === 8) {
        this.bitPos = 0;
        this.byteIdx += 1;
      }
    }
    return out >>> 0;
  }

  readVarUint() {
    let result = 0;
    let factor = 1;
    for (let guard = 0; guard < 6; guard += 1) {
      const b = this.readBits(8);
      result += (b & 0x7f) * factor;
      if ((b & 0x80) === 0) return result;
      factor *= 128;
    }
    throw new Error('VarUint inválido no código GCB3.');
  }

  readRemainingBytes() {
    if (this.bitPos > 0) {
      this.bitPos = 0;
      this.byteIdx += 1;
    }
    return this.bytes.slice(this.byteIdx);
  }
}

// ── Base64URL & Deflate-Raw ─────────────────────────────────────────────────
function bytesToBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(b64url) {
  let b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) b64 += '=';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

async function compressDeflateRawBytes(uint8) {
  const stream = new Blob([uint8]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const buf = await new Response(stream).arrayBuffer();
  return new Uint8Array(buf);
}

async function decompressDeflateRawBytes(uint8) {
  const stream = new Blob([uint8]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  const buf = await new Response(stream).arrayBuffer();
  return new Uint8Array(buf);
}

async function decompressDeflateRawText(bytes) {
  const out = await decompressDeflateRawBytes(bytes);
  return new TextDecoder().decode(out);
}

export function extractShareableBuild(charState) {
  return {
    equipment: charState?.equipment || {},
    visual: charState?.visual || {},
    pet: charState?.pet || null,
    title: charState?.title || null,
    runeItems: Array.isArray(charState?.runeItems)
      ? charState.runeItems
      : [null, null, null, null, null],
    awakening: charState?.awakening || null,
    chaseLevel: charState?.chaseLevel || null,
  };
}

// ── GCB3 Binary Encoder / Decoder ───────────────────────────────────────────
function encodeBinaryV3(characterId, characterName, charState) {
  const w = new BitWriter();
  const customTail = {};
  let hasCustomTail = false;

  const markCustom = (key, val) => {
    customTail[key] = val;
    hasCustomTail = true;
  };

  // Character ID (5 bits; 31 = custom)
  const charIdx = CHAR_INDEX_BY_ID.has(characterId) ? CHAR_INDEX_BY_ID.get(characterId) : 31;
  if (charIdx === 31) {
    markCustom('char', { id: characterId || null, name: characterName || 'Personagem' });
  }

  const eq = charState?.equipment || {};
  const vis = charState?.visual || {};
  const pet = charState?.pet && typeof charState.pet === 'object' ? charState.pet : null;
  const title = charState?.title && typeof charState.title === 'object' ? charState.title : null;
  const runes = Array.isArray(charState?.runeItems) ? charState.runeItems : [];
  const awk = charState?.awakening && typeof charState.awakening === 'object' ? charState.awakening : null;
  const chase = charState?.chaseLevel && typeof charState.chaseLevel === 'object' ? charState.chaseLevel : null;

  const hasEq = ALL_EQUIPMENT_SLOT_KEYS.some((k) => eq[k] && typeof eq[k] === 'object');
  const hasVis = ALL_VISUAL_SLOT_KEYS.some((k) => vis[k] && typeof vis[k] === 'object');
  const hasPet = Boolean(pet);
  const hasTitle = Boolean(title);
  const hasRunes = runes.some((r) => r && typeof r === 'object');

  let d1Mask = 0;
  let d2Mask = 0;
  let coreEntries = [];
  if (awk) {
    if (Array.isArray(awk.d1Checks)) {
      awk.d1Checks.forEach((v, i) => {
        if (v) d1Mask |= 1 << i;
      });
    }
    if (Array.isArray(awk.d2Checks)) {
      awk.d2Checks.forEach((v, i) => {
        if (v) d2Mask |= 1 << i;
      });
    }
    coreEntries = Object.entries(awk.coreProps || {}).filter(([, v]) => v && v.statKey);
  }
  const hasAwk = Boolean(d1Mask || d2Mask || coreEntries.length > 0);

  const activeChaseBits = CHASE_NODE_IDS.map((id) => Number(chase?.[id]) > 0);
  const hasChase = activeChaseBits.some(Boolean);

  // Header: 5 bits charIdx + 7 bits sectionMask
  w.writeBits(charIdx, 5);
  let sectionMask = 0;
  if (hasEq) sectionMask |= 1 << 0;
  if (hasVis) sectionMask |= 1 << 1;
  if (hasPet) sectionMask |= 1 << 2;
  if (hasTitle) sectionMask |= 1 << 3;
  if (hasRunes) sectionMask |= 1 << 4;
  if (hasAwk) sectionMask |= 1 << 5;
  if (hasChase) sectionMask |= 1 << 6;
  w.writeBits(sectionMask, 7);

  // 1. Equipment
  if (hasEq) {
    let eqMask = 0;
    ALL_EQUIPMENT_SLOT_KEYS.forEach((slotKey, idx) => {
      if (eq[slotKey] && typeof eq[slotKey] === 'object') eqMask |= 1 << idx;
    });
    w.writeBits(eqMask, ALL_EQUIPMENT_SLOT_KEYS.length);

    ALL_EQUIPMENT_SLOT_KEYS.forEach((slotKey, idx) => {
      if (!(eqMask & (1 << idx))) return;
      const item = eq[slotKey];
      const catalog = getCatalogItemsForSlot('equipment', slotKey);
      const itemIdx = !item.isCustom ? catalog.findIndex((c) => c.id === item.id) : -1;
      if (itemIdx < 0 || itemIdx >= 63) {
        w.writeBits(63, 6);
        if (!customTail.eq) customTail.eq = {};
        customTail.eq[slotKey] = item;
        hasCustomTail = true;
        return;
      }

      const base = catalog[itemIdx];
      w.writeBits(itemIdx, 6);

      // Stone (only on fortifiable slots)
      if (canSlotHaveStoneAndCards(slotKey)) {
        const hasStone = Boolean(item.stone && typeof item.stone === 'object');
        w.writeBits(hasStone ? 1 : 0, 1);
        if (hasStone) {
          const lvl = Math.min(31, Math.max(0, Number(item.stone.level) || 0));
          w.writeBits(lvl, 5);
          const pool = getStonePropertyPool(slotKey, base.rarity) || [];
          const spIdx = item.stone.propertyId
            ? pool.findIndex((p) => p.id === item.stone.propertyId)
            : -1;
          if (spIdx >= 0 && spIdx < 31) {
            w.writeBits(1, 1);
            w.writeBits(spIdx, 5);
          } else if (item.stone.propertyId) {
            w.writeBits(1, 1);
            w.writeBits(31, 5);
            if (!customTail.stoneProps) customTail.stoneProps = {};
            customTail.stoneProps[slotKey] = item.stone.propertyId;
            hasCustomTail = true;
          } else {
            w.writeBits(0, 1);
          }
        }
      }

      // Properties (only if not fixedProperties)
      if (!base.fixedProperties) {
        const validProps = Array.isArray(item.properties)
          ? item.properties.filter((p) => p && p.key && EQ_PROP_INDEX.has(p.key))
          : [];
        const hasProps = validProps.length > 0;
        w.writeBits(hasProps ? 1 : 0, 1);
        if (hasProps) {
          const count = Math.min(7, validProps.length);
          w.writeBits(count, 3);
          for (let i = 0; i < count; i += 1) {
            const p = validProps[i];
            w.writeBits(EQ_PROP_INDEX.get(p.key), 4);
            const defVal = getStandardPropertyDefault(base, p.key);
            const numVal = Number(p.value) || 0;
            const isDefault =
              defVal !== null &&
              defVal !== undefined &&
              Math.abs(Number(defVal) - numVal) < 1e-6;
            w.writeBits(isDefault ? 1 : 0, 1);
            if (!isDefault) {
              // Store value * 100 as varuint (handles decimals like 4.5%, 12.35%)
              const scaled = Math.round(numVal * 100);
              w.writeVarUint(scaled);
            }
          }
        }
      }

      // Cards (only on fortifiable slots)
      if (canSlotHaveStoneAndCards(slotKey)) {
        const cardsArr = Array.isArray(item.cards) ? item.cards : [];
        const hasCards = cardsArr.some(Boolean);
        w.writeBits(hasCards ? 1 : 0, 1);
        if (hasCards) {
          // Trim trailing nulls
          let len = cardsArr.length;
          while (len > 0 && !cardsArr[len - 1]) len -= 1;
          len = Math.min(4, len);
          w.writeBits(len - 1, 2); // 0..3 => 1..4 cards

          // Check if all cards are identical catalog cards (super common: 4x same BiS card!)
          const first = cardsArr[0];
          const allSameCatalog =
            len > 1 &&
            first &&
            !first.isCustom &&
            first.cardId &&
            CARD_INDEX_BY_ID.has(first.cardId) &&
            cardsArr.slice(0, len).every((c) => c && !c.isCustom && c.cardId === first.cardId);

          w.writeBits(allSameCatalog ? 1 : 0, 1);
          if (allSameCatalog) {
            w.writeBits(CARD_INDEX_BY_ID.get(first.cardId), 10);
          } else {
            for (let i = 0; i < len; i += 1) {
              const c = cardsArr[i];
              if (!c) {
                w.writeBits(0, 1);
                continue;
              }
              w.writeBits(1, 1);
              if (c.cardId && !c.isCustom && CARD_INDEX_BY_ID.has(c.cardId)) {
                w.writeBits(CARD_INDEX_BY_ID.get(c.cardId), 10);
              } else {
                w.writeBits(1023, 10);
                if (!customTail.cards) customTail.cards = [];
                customTail.cards.push({ n: c.name || 'Carta', s: c.stats || [] });
                hasCustomTail = true;
              }
            }
          }
        }
      }
    });
  }

  // 2. Visual
  if (hasVis) {
    let visMask = 0;
    ALL_VISUAL_SLOT_KEYS.forEach((slotKey, idx) => {
      if (vis[slotKey] && typeof vis[slotKey] === 'object') visMask |= 1 << idx;
    });
    w.writeBits(visMask, ALL_VISUAL_SLOT_KEYS.length);

    ALL_VISUAL_SLOT_KEYS.forEach((slotKey, idx) => {
      if (!(visMask & (1 << idx))) return;
      const item = vis[slotKey];
      const catalog = getCatalogItemsForSlot('visual', slotKey);
      const itemIdx = !item.isCustom ? catalog.findIndex((c) => c.id === item.id) : -1;
      if (itemIdx >= 0 && itemIdx < 63) {
        w.writeBits(itemIdx, 6);
      } else {
        w.writeBits(63, 6);
        if (!customTail.vis) customTail.vis = {};
        customTail.vis[slotKey] = item;
        hasCustomTail = true;
      }
    });
  }

  // 3. Pet
  if (hasPet) {
    const petCat = getCatalogItemsForSlot('pet', 'pet');
    const petIdx = petCat.findIndex((c) => c.id === pet.id);
    if (petIdx >= 0 && petIdx < 15) {
      w.writeBits(petIdx, 4);
    } else {
      w.writeBits(15, 4);
      markCustom('pet', pet);
    }
  }

  // 4. Title
  if (hasTitle) {
    const tIdx = TITLE_INDEX_BY_ID.has(title.id) ? TITLE_INDEX_BY_ID.get(title.id) : 255;
    if (tIdx < 255) {
      w.writeBits(tIdx, 8);
    } else {
      w.writeBits(255, 8);
      markCustom('title', title);
    }
  }

  // 5. Runes
  if (hasRunes) {
    let rMask = 0;
    for (let i = 0; i < 5; i += 1) {
      if (runes[i] && typeof runes[i] === 'object') rMask |= 1 << i;
    }
    w.writeBits(rMask, 5);
    for (let i = 0; i < 5; i += 1) {
      if (!(rMask & (1 << i))) continue;
      const r = runes[i];
      const setIdx = RUNE_SET_INDEX.has(r.setId) ? RUNE_SET_INDEX.get(r.setId) : 31;
      const rarIdx = RUNE_RARITY_INDEX.has(r.rarity) ? RUNE_RARITY_INDEX.get(r.rarity) : 3;
      const tierIdx = RUNE_TIER_INDEX.has(r.tier) ? RUNE_TIER_INDEX.get(r.tier) : 3;
      const level = Math.min(15, Math.max(0, Number(r.level) || 0));
      const priIdx =
        r.primaryStat && RUNE_STAT_INDEX.has(r.primaryStat)
          ? RUNE_STAT_INDEX.get(r.primaryStat)
          : 15;

      w.writeBits(setIdx, 5);
      w.writeBits(rarIdx, 2);
      w.writeBits(tierIdx, 3);
      w.writeBits(level, 4);
      w.writeBits(priIdx, 4);

      const secs = Array.isArray(r.secondaries) ? r.secondaries : [];
      let secLen = secs.length;
      while (secLen > 0 && !secs[secLen - 1]) secLen -= 1;
      secLen = Math.min(4, secLen);
      w.writeBits(secLen, 3);
      for (let j = 0; j < secLen; j += 1) {
        const s = secs[j];
        if (!s || !s.key || !RUNE_STAT_INDEX.has(s.key)) {
          w.writeBits(0, 1);
        } else {
          w.writeBits(1, 1);
          w.writeBits(RUNE_STAT_INDEX.get(s.key), 4);
          w.writeBits(Math.min(7, Math.max(0, Number(s.enhancements) || 0)), 3);
        }
      }
    }
  }

  // 6. Awakening
  if (hasAwk) {
    w.writeBits(d1Mask, D1_TREE_NODES.length);
    w.writeBits(d2Mask, D2_TREE_NODES.length);
    const validCores = coreEntries.filter(
      ([nodeId, val]) => AWK_CORE_NODE_INDEX.has(nodeId) && EQ_PROP_INDEX.has(val.statKey)
    );
    w.writeBits(Math.min(15, validCores.length), 4);
    for (let i = 0; i < Math.min(15, validCores.length); i += 1) {
      const [nodeId, val] = validCores[i];
      w.writeBits(AWK_CORE_NODE_INDEX.get(nodeId), 4);
      w.writeBits(EQ_PROP_INDEX.get(val.statKey), 4);
      w.writeVarUint(Math.round((Number(val.value) || 0) * 100));
    }
  }

  // 7. Chase Level
  if (hasChase) {
    let cMask = 0;
    activeChaseBits.forEach((active, i) => {
      if (active) cMask |= 1 << i;
    });
    w.writeBits(cMask, CHASE_NODE_IDS.length);
    CHASE_NODE_IDS.forEach((id, i) => {
      if (!(cMask & (1 << i))) return;
      w.writeVarUint(Number(chase[id]) || 0);
    });
  }

  // 8. Custom tail flag + optional UTF-8 JSON tail
  w.writeBits(hasCustomTail ? 1 : 0, 1);
  if (hasCustomTail) {
    const tailBytes = new TextEncoder().encode(JSON.stringify(customTail));
    w.writeBytes(tailBytes);
  }

  return w.toUint8Array();
}

function decodeBinaryV3(bytes) {
  const r = new BitReader(bytes);
  const charIdx = r.readBits(5);
  const sectionMask = r.readBits(7);

  const hasEq = Boolean(sectionMask & (1 << 0));
  const hasVis = Boolean(sectionMask & (1 << 1));
  const hasPet = Boolean(sectionMask & (1 << 2));
  const hasTitle = Boolean(sectionMask & (1 << 3));
  const hasRunes = Boolean(sectionMask & (1 << 4));
  const hasAwk = Boolean(sectionMask & (1 << 5));
  const hasChase = Boolean(sectionMask & (1 << 6));

  const equipment = {};
  const customEqSlots = [];
  const customStonePropSlots = [];
  const customCardSlots = [];

  if (hasEq) {
    const eqMask = r.readBits(ALL_EQUIPMENT_SLOT_KEYS.length);
    ALL_EQUIPMENT_SLOT_KEYS.forEach((slotKey, idx) => {
      if (!(eqMask & (1 << idx))) return;
      const itemIdx = r.readBits(6);
      if (itemIdx === 63) {
        customEqSlots.push(slotKey);
        return;
      }
      const catalog = getCatalogItemsForSlot('equipment', slotKey);
      const base = catalog[itemIdx];
      const hydrated = base ? JSON.parse(JSON.stringify(base)) : null;

      if (canSlotHaveStoneAndCards(slotKey)) {
        const hasStone = r.readBits(1);
        if (hasStone) {
          const level = r.readBits(5);
          const hasProp = r.readBits(1);
          let propertyId = '';
          if (hasProp) {
            const spIdx = r.readBits(5);
            if (spIdx === 31) {
              customStonePropSlots.push(slotKey);
            } else if (base) {
              const pool = getStonePropertyPool(slotKey, base.rarity) || [];
              propertyId = pool[spIdx]?.id || '';
            }
          }
          if (hydrated) hydrated.stone = { level, propertyId };
        }
      }

      if (!base || !base.fixedProperties) {
        const hasProps = r.readBits(1);
        if (hasProps) {
          const count = r.readBits(3);
          const props = [];
          for (let i = 0; i < count; i += 1) {
            const key = EQ_PROP_KEYS[r.readBits(4)];
            const isDefault = r.readBits(1);
            let value = 0;
            if (isDefault && base && key) {
              value = Number(getStandardPropertyDefault(base, key)) || 0;
            } else {
              value = r.readVarUint() / 100;
            }
            if (key) props.push({ key, value });
          }
          if (hydrated) hydrated.properties = props;
        }
      }

      if (canSlotHaveStoneAndCards(slotKey)) {
        const hasCards = r.readBits(1);
        if (hasCards) {
          const len = r.readBits(2) + 1;
          const allSame = r.readBits(1);
          const cards = [];
          if (allSame) {
            const cIdx = r.readBits(10);
            const cat = MONSTER_CARDS_CATALOG[cIdx];
            for (let i = 0; i < len; i += 1) {
              cards.push(
                cat
                  ? {
                      cardId: cat.id,
                      name: cat.name,
                      image: cat.image,
                      origin: cat.origin,
                      slotGroup: cat.slotGroup,
                      stats: cat.stats.map((s) => ({ key: s.key, value: s.value })),
                    }
                  : null
              );
            }
          } else {
            for (let i = 0; i < len; i += 1) {
              const present = r.readBits(1);
              if (!present) {
                cards.push(null);
                continue;
              }
              const cIdx = r.readBits(10);
              if (cIdx === 1023) {
                customCardSlots.push({ slotKey, cardPos: i });
                cards.push(null);
              } else {
                const cat = MONSTER_CARDS_CATALOG[cIdx];
                cards.push(
                  cat
                    ? {
                        cardId: cat.id,
                        name: cat.name,
                        image: cat.image,
                        origin: cat.origin,
                        slotGroup: cat.slotGroup,
                        stats: cat.stats.map((s) => ({ key: s.key, value: s.value })),
                      }
                    : null
                );
              }
            }
          }
          if (hydrated) hydrated.cards = cards;
        }
      }

      if (hydrated) equipment[slotKey] = hydrated;
    });
  }

  const visual = {};
  const customVisSlots = [];
  if (hasVis) {
    const visMask = r.readBits(ALL_VISUAL_SLOT_KEYS.length);
    ALL_VISUAL_SLOT_KEYS.forEach((slotKey, idx) => {
      if (!(visMask & (1 << idx))) return;
      const itemIdx = r.readBits(6);
      if (itemIdx === 63) {
        customVisSlots.push(slotKey);
        return;
      }
      const catalog = getCatalogItemsForSlot('visual', slotKey);
      const base = catalog[itemIdx];
      if (base) visual[slotKey] = JSON.parse(JSON.stringify(base));
    });
  }

  let pet = null;
  let customPet = false;
  if (hasPet) {
    const petIdx = r.readBits(4);
    if (petIdx === 15) {
      customPet = true;
    } else {
      const petCat = getCatalogItemsForSlot('pet', 'pet');
      if (petCat[petIdx]) pet = JSON.parse(JSON.stringify(petCat[petIdx]));
    }
  }

  let title = null;
  let customTitle = false;
  if (hasTitle) {
    const tIdx = r.readBits(8);
    if (tIdx === 255) {
      customTitle = true;
    } else if (TITLES_CATALOG[tIdx]) {
      title = JSON.parse(JSON.stringify(TITLES_CATALOG[tIdx]));
    }
  }

  const runeItems = [null, null, null, null, null];
  if (hasRunes) {
    const rMask = r.readBits(5);
    for (let i = 0; i < 5; i += 1) {
      if (!(rMask & (1 << i))) continue;
      const setIdx = r.readBits(5);
      const rarIdx = r.readBits(2);
      const tierIdx = r.readBits(3);
      const level = r.readBits(4);
      const priIdx = r.readBits(4);
      const secLen = r.readBits(3);
      const secondaries = [];
      for (let j = 0; j < secLen; j += 1) {
        const present = r.readBits(1);
        if (!present) {
          secondaries.push(null);
        } else {
          const statKey = RUNE_STAT_KEYS[r.readBits(4)] || '';
          const enhancements = r.readBits(3);
          secondaries.push(statKey ? { key: statKey, enhancements } : null);
        }
      }
      runeItems[i] = {
        id: `rune_imp_${i}`,
        setId: RUNE_SET_IDS[setIdx] || '',
        rarity: RUNE_RARITY_KEYS[rarIdx] || 'lendario',
        tier: RUNE_TIER_IDS[tierIdx] || 'T4',
        level,
        primaryStat: priIdx < 15 ? RUNE_STAT_KEYS[priIdx] || null : null,
        secondaries,
      };
    }
  }

  let awakening = null;
  if (hasAwk) {
    const d1Mask = r.readBits(D1_TREE_NODES.length);
    const d2Mask = r.readBits(D2_TREE_NODES.length);
    const coreCount = r.readBits(4);
    const d1Checks = D1_TREE_NODES.map((_, i) => Boolean(d1Mask & (1 << i)));
    const d2Checks = D2_TREE_NODES.map((_, i) => Boolean(d2Mask & (1 << i)));
    const coreProps = {};
    for (let i = 0; i < coreCount; i += 1) {
      const nodeId = AWK_CORE_NODE_IDS[r.readBits(4)];
      const statKey = EQ_PROP_KEYS[r.readBits(4)];
      const value = r.readVarUint() / 100;
      if (nodeId && statKey) coreProps[nodeId] = { statKey, value };
    }
    awakening = { d1Checks, d2Checks, coreProps };
  }

  let chaseLevel = null;
  if (hasChase) {
    const cMask = r.readBits(CHASE_NODE_IDS.length);
    chaseLevel = {};
    CHASE_NODE_IDS.forEach((id, i) => {
      if (cMask & (1 << i)) {
        chaseLevel[id] = r.readVarUint();
      }
    });
  }

  const hasCustomTail = r.readBits(1);
  let characterId = charIdx < CHARACTERS.length ? CHARACTERS[charIdx].id : null;
  let characterName = charIdx < CHARACTERS.length ? CHARACTERS[charIdx].name : 'Personagem';

  if (hasCustomTail) {
    const tailBytes = r.readRemainingBytes();
    const tail = JSON.parse(new TextDecoder().decode(tailBytes));
    if (charIdx === 31 && tail.char) {
      characterId = tail.char.id || null;
      characterName = tail.char.name || 'Personagem';
    }
    for (const slotKey of customEqSlots) {
      if (tail.eq?.[slotKey]) equipment[slotKey] = tail.eq[slotKey];
    }
    for (const slotKey of customStonePropSlots) {
      if (equipment[slotKey]?.stone && tail.stoneProps?.[slotKey]) {
        equipment[slotKey].stone.propertyId = tail.stoneProps[slotKey];
      }
    }
    if (Array.isArray(tail.cards)) {
      customCardSlots.forEach(({ slotKey, cardPos }, idx) => {
        const c = tail.cards[idx];
        if (c && equipment[slotKey]?.cards) {
          equipment[slotKey].cards[cardPos] = {
            isCustom: true,
            name: c.n || 'Carta',
            stats: c.s || [],
          };
        }
      });
    }
    for (const slotKey of customVisSlots) {
      if (tail.vis?.[slotKey]) visual[slotKey] = tail.vis[slotKey];
    }
    if (customPet && tail.pet) pet = tail.pet;
    if (customTitle && tail.title) title = tail.title;
  }

  return {
    characterId,
    characterName,
    build: {
      equipment,
      visual,
      pet,
      title,
      runeItems,
      awakening,
      chaseLevel,
    },
  };
}

// ── GCB2 Legacy Unpacker (compatibilidade retroativa) ───────────────────────
function unpackBuildCompactV2(packed) {
  const equipment = {};
  if (packed.e && typeof packed.e === 'object') {
    for (const [slotKey, entry] of Object.entries(packed.e)) {
      if (entry && typeof entry === 'object' && !Array.isArray(entry) && entry.c === 1) {
        equipment[slotKey] = entry.d;
        continue;
      }
      const [itemId, stone, props, cards] = Array.isArray(entry) ? entry : [entry];
      const catalog = getCatalogItemsForSlot('equipment', slotKey);
      const base = catalog.find((c) => c.id === itemId);
      if (!base) continue;

      const hydrated = JSON.parse(JSON.stringify(base));
      if (Array.isArray(stone)) {
        hydrated.stone = {
          level: Number(stone[0]) || 0,
          propertyId: typeof stone[1] === 'string' ? stone[1] : '',
        };
      }
      if (Array.isArray(props)) {
        hydrated.properties = props.map(([key, value]) => ({ key, value }));
      }
      if (Array.isArray(cards)) {
        hydrated.cards = cards.map((c) => {
          if (!c) return null;
          if (typeof c === 'string' && MONSTER_CARDS_BY_ID[c]) {
            const cat = MONSTER_CARDS_BY_ID[c];
            return {
              cardId: cat.id,
              name: cat.name,
              image: cat.image,
              origin: cat.origin,
              slotGroup: cat.slotGroup,
              stats: cat.stats.map((s) => ({ key: s.key, value: s.value })),
            };
          }
          if (typeof c === 'object') {
            return { isCustom: true, name: c.n || 'Carta', stats: c.s || [] };
          }
          return null;
        });
      }
      equipment[slotKey] = hydrated;
    }
  }

  const visual = {};
  if (packed.v && typeof packed.v === 'object') {
    for (const [slotKey, entry] of Object.entries(packed.v)) {
      if (entry && typeof entry === 'object' && !Array.isArray(entry) && entry.c === 1) {
        visual[slotKey] = entry.d;
        continue;
      }
      const catalog = getCatalogItemsForSlot('visual', slotKey);
      const base = catalog.find((c) => c.id === entry);
      if (base) visual[slotKey] = JSON.parse(JSON.stringify(base));
    }
  }

  let pet = null;
  if (packed.p) {
    if (typeof packed.p === 'object' && packed.p.c === 1) {
      pet = packed.p.d;
    } else {
      const petCat = getCatalogItemsForSlot('pet', 'pet');
      const base = petCat.find((c) => c.id === packed.p);
      if (base) pet = JSON.parse(JSON.stringify(base));
    }
  }

  let title = null;
  if (packed.t) {
    if (typeof packed.t === 'object' && packed.t.c === 1) {
      title = packed.t.d;
    } else if (TITLES_BY_ID[packed.t]) {
      title = JSON.parse(JSON.stringify(TITLES_BY_ID[packed.t]));
    }
  }

  const runeItems = Array.isArray(packed.r)
    ? Array.from({ length: 5 }, (_, i) => {
        const tuple = packed.r[i];
        if (!Array.isArray(tuple)) return null;
        const [setId, rarity, tier, level, primaryStat, secs] = tuple;
        return {
          id: `rune_imp_${i}`,
          setId: setId || '',
          rarity: rarity || 'lendario',
          tier: tier || 'T4',
          level: Number(level) || 0,
          primaryStat: primaryStat || null,
          secondaries: Array.isArray(secs)
            ? secs.map((s) =>
                Array.isArray(s) ? { key: s[0], enhancements: Number(s[1]) || 0 } : null
              )
            : [],
        };
      })
    : [null, null, null, null, null];

  let awakening = null;
  if (Array.isArray(packed.a)) {
    const [d1Mask, d2Mask, coreEntries] = packed.a;
    const d1Checks = D1_TREE_NODES.map((_, i) => Boolean(d1Mask & (1 << i)));
    const d2Checks = D2_TREE_NODES.map((_, i) => Boolean(d2Mask & (1 << i)));
    const coreProps = {};
    if (Array.isArray(coreEntries)) {
      for (const [nodeId, statKey, value] of coreEntries) {
        coreProps[nodeId] = { statKey, value };
      }
    }
    awakening = { d1Checks, d2Checks, coreProps };
  }

  return {
    equipment,
    visual,
    pet,
    title,
    runeItems,
    awakening,
    chaseLevel: packed.cl || null,
  };
}

/**
 * Gera um código ultra-compacto GCB3:... (binário bit-a-bit + deflate-raw quando menor).
 * O 1º byte do payload após GCB3: indica o modo: 0 = bruto, 1 = deflate-raw.
 */
export async function encodeCharacterBuild(characterId, characterName, charState) {
  const rawBin = encodeBinaryV3(characterId, characterName, charState);

  let payload;
  if (typeof CompressionStream !== 'undefined') {
    const compressed = await compressDeflateRawBytes(rawBin);
    if (compressed.length < rawBin.length) {
      payload = new Uint8Array(compressed.length + 1);
      payload[0] = 1;
      payload.set(compressed, 1);
    } else {
      payload = new Uint8Array(rawBin.length + 1);
      payload[0] = 0;
      payload.set(rawBin, 1);
    }
  } else {
    payload = new Uint8Array(rawBin.length + 1);
    payload[0] = 0;
    payload.set(rawBin, 1);
  }

  return `${PREFIX_V3}${bytesToBase64Url(payload)}`;
}

/**
 * Decodifica códigos GCB3:... (ultra-compactos), GCB2:... e GCB1:... (legados).
 */
export async function decodeCharacterBuild(rawCode) {
  const trimmed = String(rawCode || '').trim();
  if (!trimmed) {
    throw new Error('Cole um código de build válido (GCB3:..., GCB2:... ou GCB1:...).');
  }

  const v3Idx = trimmed.indexOf(PREFIX_V3);
  if (v3Idx !== -1) {
    const token = trimmed.slice(v3Idx + PREFIX_V3.length).split(/\s+/)[0];
    try {
      const payload = base64UrlToBytes(token);
      if (payload.length < 2) throw new Error('empty');
      const mode = payload[0];
      const body = payload.slice(1);
      let bin;
      if (mode === 1) {
        if (typeof DecompressionStream === 'undefined') {
          throw new Error('Seu navegador não suporta descompressão GCB3.');
        }
        bin = await decompressDeflateRawBytes(body);
      } else if (mode === 0) {
        bin = body;
      } else {
        throw new Error('invalid mode');
      }
      return decodeBinaryV3(bin);
    } catch (err) {
      if (err?.message?.includes('navegador')) throw err;
      throw new Error('Não foi possível ler o código GCB3. Verifique se foi copiado por completo.');
    }
  }

  const v2Idx = trimmed.indexOf(PREFIX_V2);
  if (v2Idx !== -1) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Seu navegador não suporta descompressão GCB2. Atualize o navegador.');
    }
    const token = trimmed.slice(v2Idx + PREFIX_V2.length).split(/\s+/)[0];
    let parsed;
    try {
      const bytes = base64UrlToBytes(token);
      const json = await decompressDeflateRawText(bytes);
      parsed = JSON.parse(json);
    } catch {
      throw new Error('Não foi possível ler o código GCB2. Verifique se foi copiado por completo.');
    }
    if (!parsed || typeof parsed !== 'object' || !parsed.b || typeof parsed.b !== 'object') {
      throw new Error('Estrutura da build inválida ou corrompida.');
    }
    return {
      characterId: typeof parsed.c === 'string' ? parsed.c : null,
      characterName: typeof parsed.n === 'string' ? parsed.n : 'Personagem',
      build: unpackBuildCompactV2(parsed.b),
    };
  }

  const v1Idx = trimmed.indexOf(PREFIX_V1);
  if (v1Idx !== -1) {
    const token = trimmed.slice(v1Idx + PREFIX_V1.length).split(/\s+/)[0];
    let parsed;
    try {
      const bytes = base64UrlToBytes(token);
      const json = new TextDecoder().decode(bytes);
      parsed = JSON.parse(json);
    } catch {
      throw new Error('Não foi possível ler o código GCB1. Verifique se foi copiado por completo.');
    }
    if (!parsed || typeof parsed !== 'object' || !parsed.b || typeof parsed.b !== 'object') {
      throw new Error('Estrutura da build inválida ou corrompida.');
    }
    return {
      characterId: typeof parsed.cid === 'string' ? parsed.cid : null,
      characterName: typeof parsed.name === 'string' ? parsed.name : 'Personagem',
      build: extractShareableBuild(parsed.b),
    };
  }

  throw new Error('Código inválido: o código da build deve começar com "GCB3:", "GCB2:" ou "GCB1:".');
}
