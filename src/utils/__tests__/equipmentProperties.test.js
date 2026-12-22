import { describe, expect, it } from 'vitest';
import { applyBisProperties, getAllowedPropertiesForItem, getBisProperties, getPerfectPropertyVariant } from '../../constants/equipmentSystem';
import { calculateVisualSetEffects } from '../../constants/visualCatalog';

describe('Indicador de propriedades', () => {
  const ancestral = properties => getPerfectPropertyVariant({ rarity: 'ancestral', properties }, 'arma');
  const base = ['critDamage', 'attack', 'critChance', 'specialAttack'].map(key => ({ key }));

  it('reserva a estrela amarela para a combinação BiS em qualquer ordem', () => {
    expect(ancestral([{ key: 'backAttackDmg' }, ...base])).toBe('bis');
  });

  it('usa azul para qualquer outra combinação completa, mesmo com dano nas costas', () => {
    expect(ancestral([...base, { key: 'mpRecovery' }])).toBe('complete');
    const keys = ['hp', 'defense', 'mpRecovery', 'hpRecovery', 'backAttackDmg'];
    expect(ancestral(keys.map(key => ({ key })))).toBe('complete');
  });

  it('ignora itens incompletos ou com propriedades repetidas', () => {
    for (const props of [undefined, base, [...base, null], [...base, base[0]], [...base, { key: '' }]]) {
      expect(ancestral(props)).toBeNull();
    }
  });
});

describe('Propriedades BiS em lote', () => {
  it.each([['normal', 1], ['raro', 2], ['epico', 3], ['lendario', 4], ['ancestral', 5]])(
    'preenche a grade %s respeitando a prioridade', (rarity, slots) => {
      const { arma } = applyBisProperties({ arma: { rarity } });
      const order = ['critDamage', 'critChance', 'attack', 'specialAttack', 'backAttackDmg'];
      expect(arma.properties.map(p => p.key)).toEqual(order.slice(0, slots));
      expect(getPerfectPropertyVariant(arma, 'arma')).toBe('bis');
      expect(getAllowedPropertiesForItem(arma).some(p => p.key === 'backAttackDmg')).toBe(slots === 5);
    }
  );

  it('usa recuperação de MP quando o item não aceita uma prioridade maior', () => {
    const item = { rarity: 'epico', propertyValues: { critDamage: 24, mpRecovery: 6, specialAttack: 700, backAttackDmg: 2 } };
    expect(getBisProperties(item, 'anel')).toEqual([
      { key: 'critDamage', value: 24 }, { key: 'specialAttack', value: 700 }, { key: 'mpRecovery', value: 6 },
    ]);
  });

  it('respeita os limites ancestrais e preserva os demais dados', () => {
    const arma = { rarity: 'ancestral', cards: [{ key: 'test' }], stone: { level: 18 }, properties: [] };
    const fixed = { fixedProperties: true };
    const result = applyBisProperties({ arma, asas: arma, colar: arma, anel: fixed, cota: null });
    expect(result.arma.properties.at(-1).value).toBe(5);
    expect(result.asas.properties.at(-1).value).toBe(2.5);
    expect(result.arma.cards).toBe(arma.cards);
    expect(result.arma.stone).toBe(arma.stone);
    expect(result.colar).toBe(arma);
    expect(result.anel).toBe(fixed);
    expect(result.cota).toBeNull();
    expect(arma.properties).toEqual([]);
  });
});

it('ativa o bônus de quatro peças com um visual personalizado da temporada', () => {
  const item = { setId: 'visual_s8' };
  const visual = { elmo: item, cota: item, calca: item };
  expect(calculateVisualSetEffects(visual).activeSets[0].activeTiers).toHaveLength(0);
  visual.luva = { isCustom: true, setId: 'visual_s8', season: 8 };
  expect(calculateVisualSetEffects(visual).activeSets[0].activeTiers).toHaveLength(1);
});
