import { currentAttack } from './attackHistory';
import { getLatestWednesdayResetMs } from './dateReset';
import { canItemEditProperties, getPerfectPropertyVariant } from '../constants/equipmentSystem';
import { D1_STEPS, D2_STEPS } from '../constants/gameData';

export function dashboardMetrics(data, characters, summary) {
  const current = currentAttack(data);
  const week = getLatestWednesdayResetMs(data.lastWeeklyResetMs);
  const baseline = data.attackHistory?.find(p => p.at >= week)?.values;
  let total = 0, gain = 0, bis = 0, editable = 0, d1 = 0, d2 = 0;
  const titles = new Set();
  let best = 0;
  for (const { id } of characters) {
    const state = data.characters[id];
    total += current[id];
    best = Math.max(best, current[id]);
    if (state.title?.id) titles.add(state.title.id);
    if (baseline?.[id] != null) gain += current[id] - baseline[id];
    if (state.awakening.d1Checks.filter(Boolean).length === D1_STEPS.length) d1++;
    if (state.awakening.d2Checks.filter(Boolean).length === D2_STEPS.length) d2++;
    for (const [slot, item] of Object.entries(state.equipment)) {
      if (!canItemEditProperties(slot, item)) continue;
      editable++;
      if (getPerfectPropertyVariant(item, slot, data.equipmentPrefs) === 'bis') bis++;
    }
  }
  const format = n => n.toLocaleString('pt-BR');
  const { heroes, monsterCards, visualChase } = data.accountCollections;
  const sum = obj => Object.values(obj).reduce((a, b) => a + Number(b), 0);
  return {
    million: [summary.chars1000kPlus, 'account', 'overview'],
    elite: [summary.chars1500kPlus, 'account', 'overview'],
    awakening: ['D1 ' + d1 + ' · D2 ' + d2, 'progression', 'awakening'],
    earrings: [summary.completeEarringChars, 'progression', 'earrings'],
    cores: [format(summary.totalDimCores), 'progression', 'earrings'],
    average: [characters.length ? format(Math.round(total / characters.length)) : '—', 'account', 'overview'],
    total: [format(total), 'account', 'overview'],
    best: [characters.length ? format(best) : '—', 'account', 'overview'],
    titles: [titles.size, 'account', 'characters'],
    gain: [(gain > 0 ? '+' : '') + format(gain), 'progression', 'attackHistory'],
    bis: [bis + ' / ' + editable, 'account', 'characters'],
    heroes: [sum(heroes.classes) + ' classes', 'account', 'heroes'],
    cards: ['Nível ' + format(monsterCards.totalLevel), 'account', 'monsterCards'],
    visuals: [sum(visualChase.completedSets) + ' conjuntos', 'account', 'visualChase'],
  };
}
