import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CHARACTERS } from '../../constants/characters';
import { createInitialData } from '../storage';
import { computeAccountSummary } from '../calculations';
import { CARDS, PRESETS, readInterface, themeVars } from '../interface';
import { dashboardMetrics } from '../dashboard';
import { SummaryDashboard } from '../../components/layout/SummaryDashboard';

describe('Preferências de interface', () => {
  it('preserva o modo compacto e o resumo oculto de versões anteriores', () => {
    expect(readInterface({ compactMode: true, showDashboard: false })).toMatchObject({
      density: 'compact', showDashboard: false, home: 'weekly', cards: PRESETS.Original,
    });
  });

  it('restaura navegação, arte, ordem e seleções independentes', () => {
    const prefs = readInterface({
      home: 'last', lastRoute: 'progression/attackHistory', lastChar: 'elesis', remember: true,
      accent: '#db2777', png: 'avatar', density: 'ultra', motion: true, opacity: 55,
      hidden: ['elesis'], excluded: ['lire'], cards: ['gain', 'weekly', 'bis'],
    });
    expect(readInterface(JSON.parse(JSON.stringify(prefs)))).toEqual(prefs);
    expect(prefs.hidden).toEqual(['elesis']);
    expect(prefs.excluded).toEqual(['lire']);
    expect(themeVars(prefs.accent)['--color-indigo-500']).toContain('#db2777');
  });

  it('ignora identificadores inválidos e respeita a escolha de ocultar todos os cards', () => {
    expect(readInterface({ cards: ['gain', 'fake', 'gain'], hidden: ['fake'], home: 'fake',
      accent: 'invalid', density: 'fake', opacity: -10 })).toMatchObject({
      cards: ['gain'], hidden: [], home: 'weekly', accent: '#6366f1', density: 'normal', opacity: 10,
    });
    expect(readInterface({ cards: [] }).cards).toEqual([]);
  });
});

describe('Painel de Resumo', () => {
  const data = createInitialData();
  const chars = CHARACTERS.filter(c => c.id === 'elesis');
  const summary = list => computeAccountSummary(list, data.characters, {}, data.accountCollections);

  it('considera apenas os personagens selecionados e preserva os demais dados', () => {
    const sample = structuredClone(data);
    sample.characters.lire.equipment.arma = { rarity: 'epico' };
    sample.characters.elesis.equipment.arma = { rarity: 'normal', properties: [{ key: 'critDamage', value: 24 }] };
    const metrics = dashboardMetrics(sample, chars, summary(chars));
    expect(metrics.bis[0]).toBe('1 / 1');
    expect(metrics.average[0]).toBe(metrics.total[0]);
    expect(sample.characters.lire.equipment.arma).toEqual({ rarity: 'epico' });
  });

  it('renderiza todos os indicadores sem personagens nas estatísticas', () => {
    const html = renderToStaticMarkup(createElement(SummaryDashboard, {
      cards: Object.keys(CARDS), characters: [], saveData: data, accountSummary: summary([]), totalCharacters: 0,
    }));
    expect(html).toContain('Ganho semanal de AT');
    expect(html).not.toMatch(/NaN|Infinity|undefined/);
  });
});
