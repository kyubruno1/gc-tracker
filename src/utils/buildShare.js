/**
 * Codificação e decodificação de build individual de personagem para compartilhamento (ex.: Discord).
 * Formato: GCB1:<base64-utf8>
 */

const PREFIX = 'GCB1:';

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64ToUtf8(b64url) {
  let b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) b64 += '=';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Extrai apenas os campos de build do personagem (sem afetar marcos/semanais da conta).
 */
export function extractShareableBuild(charState) {
  return {
    equipment: charState?.equipment || {},
    visual: charState?.visual || {},
    pet: charState?.pet || null,
    title: charState?.title || null,
    runeItems: Array.isArray(charState?.runeItems) ? charState.runeItems : [null, null, null, null, null],
    awakening: charState?.awakening || null,
    chaseLevel: charState?.chaseLevel || null,
  };
}

export function encodeCharacterBuild(characterId, characterName, charState) {
  const payload = {
    v: 1,
    cid: characterId,
    name: characterName || characterId,
    b: extractShareableBuild(charState),
  };
  const json = JSON.stringify(payload);
  return `${PREFIX}${utf8ToBase64(json)}`;
}

export function decodeCharacterBuild(rawCode) {
  const trimmed = String(rawCode || '').trim();
  if (!trimmed) {
    throw new Error('Cole um código de build válido (começando com GCB1:).');
  }
  const idx = trimmed.indexOf(PREFIX);
  if (idx === -1) {
    throw new Error('Código inválido: o código da build deve começar com "GCB1:".');
  }
  const token = trimmed.slice(idx + PREFIX.length).split(/\s+/)[0];
  let parsed;
  try {
    const json = base64ToUtf8(token);
    parsed = JSON.parse(json);
  } catch {
    throw new Error('Não foi possível ler o código. Verifique se ele foi copiado por completo.');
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
