import { CHARACTERS } from '../constants/characters';
import { calculateCharacterStats } from './calculations';
import { getLatestWednesdayResetMs } from './dateReset';

export function monthStart(ms) {
  const offset = 3 * 3600000;
  const brt = new Date(ms - offset);
  return Date.UTC(brt.getUTCFullYear(), brt.getUTCMonth(), 1) + offset;
}

export function currentAttack(data) {
  return Object.fromEntries(CHARACTERS.map(char => {
    const stats = calculateCharacterStats(
      data.characters[char.id], char.resourceType, data.accountCollections, data.characters
    );
    return [char.id, Math.round(stats.totalAttack)];
  }));
}

// A primeira leitura do mês pode cair entre dois resets semanais.
function periodStart(ms) {
  return Math.max(monthStart(ms), getLatestWednesdayResetMs(ms));
}

export function recordAttack(data, now) {
  const history = data.attackHistory || [];
  if (history.at(-1)?.at >= periodStart(now)) return data;
  const point = { at: now, values: currentAttack(data) };
  return { ...data, attackHistory: [...history, point] };
}

export function sanitizeHistory(raw, now) {
  if (!Array.isArray(raw)) return [];
  const points = new Map();
  for (const point of raw) {
    const at = point?.at;
    if (!Number.isSafeInteger(at) || at <= 0 || at > now) continue;
    const start = periodStart(at);
    if (points.get(start)?.at <= at) continue;
    const values = {};
    for (const { id } of CHARACTERS) {
      const value = point.values?.[id];
      if (Number.isSafeInteger(value) && value >= 0) values[id] = value;
    }
    if (Object.keys(values).length) points.set(start, { at, values });
  }
  return [...points.values()].sort((a, b) => a.at - b.at);
}

export function attackRanking(characters, current, history, start) {
  const baseline = history.find(point => point.at >= start);
  return characters.map(char => {
    const previous = baseline?.values[char.id];
    const value = current[char.id];
    return { char, value, previous, gain: previous == null ? null : value - previous };
  }).sort((a, b) => (b.gain ?? -Infinity) - (a.gain ?? -Infinity) || b.value - a.value);
}
