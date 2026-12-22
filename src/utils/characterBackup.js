import { CHARACTERS } from '../constants/characters';
import { sanitizeImportedData } from './storage';

const FORMAT = 'gc-tracker-character';
const record = value => value && typeof value === 'object' && !Array.isArray(value);

export function exportCharacter(data, id) {
  return {
    format: FORMAT, version: 1, characterId: id,
    lastWeeklyResetMs: data.lastWeeklyResetMs,
    character: data.characters[id],
  };
}

export function backupCharacters(raw) {
  const individual = raw?.format === FORMAT;
  if (individual && raw.version !== 1) throw new Error('Versão de personagem incompatível.');
  const source = individual ? { [raw.characterId]: raw.character } : raw?.characters;
  const matches = CHARACTERS.filter(({ id }) => record(source?.[id]));
  if (!matches.length || matches.some(({ id }) =>
    !['equipment', 'weekly', 'voidCalc', 'awakening'].some(key => record(source[id][key])))) {
    throw new Error('Backup inválido ou sem personagens reconhecidos.');
  }
  return matches;
}

export function requireAccount(raw) {
  if (raw?.format === FORMAT) throw new Error('Use Importar personagem para arquivos individuais.');
  if (backupCharacters(raw).length === 1) throw new Error('Use a restauração por personagem para backups individuais.');
}

export function restoreCharacter(data, raw, id, now = Date.now()) {
  if (!backupCharacters(raw).some(c => c.id === id)) throw new Error('Personagem ausente no backup.');
  const saved = raw.format === FORMAT ? raw.character : raw.characters[id];
  const clean = sanitizeImportedData({
    characters: { [id]: saved }, lastWeeklyResetMs: raw.lastWeeklyResetMs,
  }, now);
  return { ...data, characters: { ...data.characters, [id]: clean.characters[id] } };
}
