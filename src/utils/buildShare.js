import { D1_TREE_NODES, D2_TREE_NODES } from '../constants/awakeningCatalog';
import { getCatalogItemsForSlot } from '../constants/equipmentCatalog';
import { MONSTER_CARDS_BY_ID } from '../constants/monsterCardsCatalog';
import { TITLES_CATALOG } from '../constants/titlesCatalog';

/**
 * Codificação compacta e decodificação de build individual de personagem (para Discord/chat).
 * - GCB2: formato compacto por referência de ID + compressão deflate-raw (~85–95% menor).
 * - GCB1: formato legado JSON base64 (mantido por compatibilidade).
 */

const PREFIX_V2 = 'GCB2:';
const PREFIX_V1 = 'GCB1:';

const TITLES_BY_ID = Object.fromEntries(TITLES_CATALOG.map((t) => [t.id, t]));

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

async function compressDeflateRaw(str) {
  const input = new TextEncoder().encode(str);
  const stream = new Blob([input]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const buf = await new Response(stream).arrayBuffer();
  return new Uint8Array(buf);
}

async function decompressDeflateRaw(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  const buf = await new Response(stream).arrayBuffer();
  return new TextDecoder().decode(buf);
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

function packBuildCompact(charState) {
  const out = {};

  // 1. Equipamentos (salva apenas ID + customizações de pedra/props/cartas)
  const eq = charState?.equipment || {};
  const packedEq = {};
  for (const [slotKey, item] of Object.entries(eq)) {
    if (!item || typeof item !== 'object') continue;
    const catalog = getCatalogItemsForSlot('equipment', slotKey);
    const inCatalog = !item.isCustom && catalog.some((c) => c.id === item.id);
    if (!inCatalog) {
      packedEq[slotKey] = { c: 1, d: item };
      continue;
    }

    const stone =
      item.stone && typeof item.stone === 'object'
        ? item.stone.propertyId
          ? [Number(item.stone.level) || 0, item.stone.propertyId]
          : [Number(item.stone.level) || 0]
        : 0;

    const props =
      !item.fixedProperties && Array.isArray(item.properties) && item.properties.some((p) => p?.key)
        ? item.properties.filter((p) => p && p.key).map((p) => [p.key, p.value])
        : 0;

    const cards =
      Array.isArray(item.cards) && item.cards.some(Boolean)
        ? item.cards.map((c) => {
            if (!c) return 0;
            if (c.cardId && !c.isCustom && MONSTER_CARDS_BY_ID[c.cardId]) return c.cardId;
            return { n: c.name || 'Carta', s: c.stats || [] };
          })
        : 0;

    const tuple = [item.id];
    if (stone || props || cards) tuple.push(stone);
    if (props || cards) tuple.push(props);
    if (cards) tuple.push(cards);
    packedEq[slotKey] = tuple.length === 1 ? item.id : tuple;
  }
  if (Object.keys(packedEq).length > 0) out.e = packedEq;

  // 2. Visual (apenas ID para itens do catálogo)
  const vis = charState?.visual || {};
  const packedVis = {};
  for (const [slotKey, item] of Object.entries(vis)) {
    if (!item || typeof item !== 'object') continue;
    const catalog = getCatalogItemsForSlot('visual', slotKey);
    const inCatalog = !item.isCustom && catalog.some((c) => c.id === item.id);
    packedVis[slotKey] = inCatalog ? item.id : { c: 1, d: item };
  }
  if (Object.keys(packedVis).length > 0) out.v = packedVis;

  // 3. Mascote
  if (charState?.pet && typeof charState.pet === 'object') {
    const petCat = getCatalogItemsForSlot('pet', 'pet');
    const inCat = petCat.some((c) => c.id === charState.pet.id);
    out.p = inCat ? charState.pet.id : { c: 1, d: charState.pet };
  }

  // 4. Título
  if (charState?.title && typeof charState.title === 'object') {
    out.t = TITLES_BY_ID[charState.title.id] ? charState.title.id : { c: 1, d: charState.title };
  }

  // 5. Runas (tuplas compactas)
  const runes = Array.isArray(charState?.runeItems) ? charState.runeItems : [];
  if (runes.some(Boolean)) {
    out.r = Array.from({ length: 5 }, (_, i) => {
      const r = runes[i];
      if (!r || typeof r !== 'object') return 0;
      const secs = Array.isArray(r.secondaries)
        ? r.secondaries.map((s) => (s && s.key ? [s.key, Number(s.enhancements) || 0] : 0))
        : 0;
      return [
        r.setId || '',
        r.rarity || 'lendario',
        r.tier || 'T4',
        Number(r.level) || 0,
        r.primaryStat || '',
        secs,
      ];
    });
  }

  // 6. Despertar (bitmask para d1/d2 + tuplas de coreProps)
  const awk = charState?.awakening;
  if (awk && typeof awk === 'object') {
    let d1Mask = 0;
    if (Array.isArray(awk.d1Checks)) {
      awk.d1Checks.forEach((v, i) => {
        if (v) d1Mask |= 1 << i;
      });
    }
    let d2Mask = 0;
    if (Array.isArray(awk.d2Checks)) {
      awk.d2Checks.forEach((v, i) => {
        if (v) d2Mask |= 1 << i;
      });
    }
    const coreEntries = Object.entries(awk.coreProps || {})
      .filter(([, v]) => v && v.statKey)
      .map(([k, v]) => [k, v.statKey, v.value]);
    if (d1Mask || d2Mask || coreEntries.length > 0) {
      out.a = [d1Mask, d2Mask, coreEntries];
    }
  }

  // 7. Chase Level (apenas se preenchido)
  if (charState?.chaseLevel && typeof charState.chaseLevel === 'object') {
    const nonZero = Object.fromEntries(
      Object.entries(charState.chaseLevel).filter(([, v]) => Number(v) > 0)
    );
    if (Object.keys(nonZero).length > 0) out.cl = nonZero;
  }

  return out;
}

function unpackBuildCompact(packed) {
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
      if (entry && typeof entry === 'object' && entry.c === 1) {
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
 * Gera um código compacto GCB2:... (ou GCB1:... se CompressionStream não estiver disponível).
 */
export async function encodeCharacterBuild(characterId, characterName, charState) {
  const compactPayload = {
    c: characterId,
    n: characterName || characterId,
    b: packBuildCompact(charState),
  };
  const json = JSON.stringify(compactPayload);

  if (typeof CompressionStream !== 'undefined') {
    const compressed = await compressDeflateRaw(json);
    return `${PREFIX_V2}${bytesToBase64Url(compressed)}`;
  }

  const rawBytes = new TextEncoder().encode(
    JSON.stringify({
      v: 1,
      cid: characterId,
      name: characterName || characterId,
      b: extractShareableBuild(charState),
    })
  );
  return `${PREFIX_V1}${bytesToBase64Url(rawBytes)}`;
}

/**
 * Decodifica tanto códigos compactos GCB2:... quanto legados GCB1:...
 */
export async function decodeCharacterBuild(rawCode) {
  const trimmed = String(rawCode || '').trim();
  if (!trimmed) {
    throw new Error('Cole um código de build válido (GCB2:... ou GCB1:...).');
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
      const json = await decompressDeflateRaw(bytes);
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
      build: unpackBuildCompact(parsed.b),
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

  throw new Error('Código inválido: o código da build deve começar com "GCB2:" ou "GCB1:".');
}
