import { afterEach, expect, it, vi } from 'vitest';
import { renderCharacterCard } from '../exportCharacterCard';

afterEach(() => vi.unstubAllGlobals());

it.each([['stats', 'art'], ['items', 'art'], ['stats', 'avatar'], ['items', 'avatar']])('prepara a prévia sem baixar o PNG de %s com %s sem contagem de itens', async (variant, portrait) => {
  const labels = [];
  const images = [];
  const ctx = {
    fillText: text => labels.push(text),
    measureText: () => ({ width: 50 }),
    createRadialGradient: () => ({ addColorStop: vi.fn() }),
    drawImage: vi.fn(),
  };
  for (const method of ['save', 'restore', 'clip', 'arc', 'arcTo', 'moveTo', 'beginPath', 'closePath', 'fill', 'fillRect', 'stroke']) {
    ctx[method] = vi.fn();
  }
  const link = { click: vi.fn() };
  const canvas = { getContext: () => ctx, toDataURL: () => 'data:image/png' };
  vi.stubGlobal('document', { createElement: tag => tag === 'canvas' ? canvas : link });
  vi.stubGlobal('Image', class {
    width = 48;
    height = 48;
    set src(value) { images.push(value); this.onload(); }
  });
  const result = await renderCharacterCard({
    variant,
    portrait,
    char: { id: 'elesis', name: 'Elesis' },
    stats: { equippedCount: 1, attack: 32456.75, totalAttack: 1234567, specialAttack: 9000.5, backAttackDmg: 5 },
    charState: {
      equipment: { arma: { image: 'arma.png', stone: { level: 12 } } },
      visual: { traje: { image: 'traje.png' } },
    },
  });
  expect(result).toBe(canvas);
  expect(link.click).not.toHaveBeenCalled();
  expect(images[0]).toBe(portrait === 'avatar' ? './avatars/elesis.png' : './characters/elesis.webp');
  expect(labels.join(' ')).not.toContain('itens equipados');
  expect(labels).toContain('1.234.567');
  expect(labels).toContain('Ataque + Ataque Especial: 41.457,25   |   Dano nas costas: 5.00%');
  if (variant === 'items') {
    expect(ctx.drawImage).toHaveBeenCalledTimes(3);
    expect(labels).toEqual(expect.arrayContaining(['Arma', '+12', 'Piercing', 'Traje', 'Arma 4ª', 'Escudos']));
    expect(labels).not.toContain('Defesa');
  } else {
    expect(labels).toContain('32.456,75');
    expect(labels).toContain('9.000,5');
    expect(labels).toContain('Defesa');
    expect(labels).not.toContain('VISUAIS');
  }
});
