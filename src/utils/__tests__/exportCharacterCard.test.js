import { afterEach, expect, it, vi } from 'vitest';
import { exportCharacterCardPng } from '../exportCharacterCard';

afterEach(() => vi.unstubAllGlobals());

it.each([['stats', 'art'], ['items', 'art'], ['stats', 'avatar'], ['items', 'avatar']])('exporta o PNG de %s com %s sem contagem de itens', async (variant, portrait) => {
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
  await exportCharacterCardPng({
    variant,
    portrait,
    char: { id: 'elesis', name: 'Elesis' },
    stats: { equippedCount: 1, attack: 100, totalAttack: 200, backAttackDmg: 5 },
    charState: {
      equipment: { arma: { image: 'arma.png', stone: { level: 12 } } },
      visual: { traje: { image: 'traje.png' } },
    },
  });
  expect(link.click).toHaveBeenCalledOnce();
  expect(images[0]).toBe(portrait === 'avatar' ? './avatars/elesis.png' : './characters/elesis.webp');
  expect(labels.join(' ')).not.toContain('itens equipados');
  expect(labels).toContain('Ataque + Ataque Total: 300   |   Dano nas costas: 5.00%');
  if (variant === 'items') {
    expect(link.download).toBe('elesis-equipamentos.png');
    expect(ctx.drawImage).toHaveBeenCalledTimes(3);
    expect(labels).toEqual(expect.arrayContaining(['Arma', '+12', 'Piercing', 'Traje', 'Arma 4ª', 'Escudos']));
    expect(labels).not.toContain('Defesa');
  } else {
    expect(link.download).toBe('elesis-card.png');
    expect(labels).toContain('Defesa');
    expect(labels).not.toContain('VISUAIS');
  }
});
