import { CHARACTERS, VOID_AT } from '../constants/characters';
import { calculateCharacterStats } from './calculations';
import { VOID_RUNS, VOID_DIFFICULTIES, VOID_WEEKLY_RUNS } from '../constants/gameData';

export function setBulkVoidDifficulty(settings, scope, difficulty) {
  const next = { ...settings };
  for (const { id } of VOID_RUNS) {
    if (scope !== 'both' && scope !== id) continue;
    const selected = difficulty ? Object.fromEntries(CHARACTERS.map(c => [c.id, difficulty])) : {};
    next[id] = { ...settings[id], selected };
  }
  return next;
}

export function voidPower(data, char) {
  return calculateCharacterStats(
    data.characters[char.id], char.resourceType, data.accountCollections, data.characters
  ).totalAttack;
}

export function voidDifficulty(settings, id, charId, power) {
  const rule = settings[id];
  if (settings.mode === 'manual') {
    return VOID_DIFFICULTIES.find(level => level.id === rule.selected[charId]);
  }
  if (settings.mode !== 'auto' || !power) return;
  return VOID_DIFFICULTIES.findLast(level => {
    const threshold = rule.limits?.[level.id] ?? VOID_AT[id][level.id];
    return power >= threshold;
  });
}

export function convertVoidPieces(state, id, rewardOnly = false) {
  const full = id + 'Full';
  const half = id + 'Half';
  const available = Math.floor(state.voidCalc[half] / 2);
  const credited = Math.min(available, Math.floor((state.voidCredits?.[half] || 0) / 2));
  const pairs = rewardOnly ? credited : available;
  if (!pairs) return state;
  const convert = (balance, count) => ({
    ...balance,
    [full]: (balance[full] || 0) + count,
    [half]: balance[half] - count * 2,
  });
  // Keep the reversible weekly credit in the same units as the balance.
  return {
    ...state,
    voidCalc: convert(state.voidCalc, pairs),
    voidCredits: credited ? convert(state.voidCredits, credited) : state.voidCredits,
  };
}

export function applyVoidCredits(data, charId, next) {
  const prev = data.characters[charId];
  const settings = data.voidSettings;
  if (!prev || !settings) return next;
  let power;
  for (const { id, weekly } of VOID_RUNS) {
    const done = Boolean(next.weekly[weekly]);
    if (done === Boolean(prev.weekly[weekly])) continue;
    let level;
    if (done) {
      if (settings.mode === 'auto') power ??= voidPower(data, CHARACTERS.find(c => c.id === charId));
      level = voidDifficulty(settings, id, charId, power);
      if (!level) continue;
    }
    // Undo the original credit even if the gear or settings have since changed.
    const voidCalc = { ...next.voidCalc };
    const voidCredits = { ...next.voidCredits };
    for (const unit of ['Full', 'Half']) {
      const key = id + unit;
      const delta = done ? level[unit.toLowerCase()] * VOID_WEEKLY_RUNS : -(prev.voidCredits?.[key] || 0);
      voidCalc[key] = Math.max(0, voidCalc[key] + delta);
      voidCredits[key] = done ? delta : 0;
    }
    next = { ...next, voidCalc, voidCredits };
    if (done && settings.convertPieces) next = convertVoidPieces(next, id, true);
  }
  return next;
}
