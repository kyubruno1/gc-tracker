import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import AttackHistoryTab from '../../tabs/AttackHistoryTab';
import { attackRanking, currentAttack, monthStart, recordAttack, sanitizeHistory } from '../attackHistory';
import { applyWeeklyResetToData, createInitialData, sanitizeImportedData } from '../storage';
import { getLatestWednesdayResetMs } from '../dateReset';
import { CHARACTERS } from '../../constants/characters';
import { ONE_WEEK_MS } from '../../constants/storage';

const now = Date.UTC(2026, 11, 10, 12);
const reset = getLatestWednesdayResetMs(now);
const next = reset + ONE_WEEK_MS;

describe('Evolução de AT', () => {
  it('renderiza o estado inicial e o gráfico com o ranking filtrado após uma melhoria', () => {
    const saveData = createInitialData(now);
    const filteredCharacters = CHARACTERS.filter(c => c.id === 'elesis');
    const render = () => renderToStaticMarkup(createElement(AttackHistoryTab, { saveData, filteredCharacters }));
    expect(render()).toContain('Primeiro registro');
    saveData.characters.elesis.equipment.arma = { name: 'Teste', stats: { attack: 9000 } };
    const html = render();
    expect(html).toContain('<polyline');
    expect(html).toContain('Maior evolução · Elesis');
    expect(html).not.toContain('Lire');
  });

  it('registra a build de cada personagem e mantém a base nos resets manuais', () => {
    const data = createInitialData(now);
    const first = data.attackHistory[0];
    expect(Object.keys(first.values)).toHaveLength(CHARACTERS.length);
    data.characters.elesis.equipment.arma = { name: 'Teste', stats: { attack: 9000 } };
    const manual = applyWeeklyResetToData(data, reset);
    expect(manual.attackHistory).toEqual([first]);
    const weekly = applyWeeklyResetToData(manual, next);
    expect(weekly.attackHistory).toHaveLength(2);
    expect(weekly.attackHistory[1].values).toEqual(currentAttack(data));
    expect(weekly.attackHistory[1].values.elesis).toBeGreaterThan(first.values.elesis);
    expect(recordAttack(weekly, next + 1000)).toBe(weekly);
    expect(applyWeeklyResetToData(weekly, next).attackHistory).toHaveLength(2);
  });

  it('registra a virada mensal às 00h de Brasília, inclusive entre resets', () => {
    const midnight = Date.UTC(2027, 0, 1, 3);
    const data = createInitialData(midnight - 1000);
    expect(monthStart(midnight)).toBe(midnight);
    expect(recordAttack(data, midnight - 1)).toBe(data);
    const updated = recordAttack(data, midnight);
    expect(updated.attackHistory.map(p => p.at)).toEqual([midnight - 1000, midnight]);
    expect(recordAttack(updated, midnight + 1)).toBe(updated);
  });

  it('migra saves antigos e não inventa medições nas semanas offline', () => {
    const data = createInitialData(now);
    delete data.attackHistory;
    const migrated = sanitizeImportedData(data, now);
    const later = now + 5 * ONE_WEEK_MS;
    const restored = sanitizeImportedData(JSON.parse(JSON.stringify(migrated)), later);
    expect(restored.attackHistory.map(p => p.at)).toEqual([now, later]);
    expect(sanitizeImportedData(restored, later).attackHistory).toEqual(restored.attackHistory);
  });

  it('descarta dados inválidos e conserva a primeira leitura de cada período', () => {
    expect(sanitizeHistory([
      null, { at: now + 1, values: { elesis: 99 } },
      { at: now, values: { elesis: 10 } },
      { at: now - 10, values: { elesis: 0, lire: -1, fake: 5 } },
    ], now)).toEqual([{ at: now - 10, values: { elesis: 0 } }]);
  });

  it('ordena por ganho absoluto, incluindo perdas e personagens sem base', () => {
    const chars = ['elesis', 'lire', 'arme'].map(id => ({ id }));
    const current = { elesis: 400, lire: 300, arme: 900 };
    const history = [{ at: now, values: { elesis: 420, lire: 200 } }];
    const ranking = attackRanking(chars, current, history, reset);
    expect(ranking.map(r => [r.char.id, r.gain])).toEqual([['lire', 100], ['elesis', -20], ['arme', null]]);
  });
});
