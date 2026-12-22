import { expect, it } from 'vitest';
import { buildLink, readBuildHash } from '../buildLink';
import { decodeCharacterBuild, encodeCharacterBuild } from '../buildShare';
import { createInitialData } from '../storage';
import { rankRows, shareStyle, signature } from '../shareImages';

it('compartilha a build no fragmento sem parâmetros da página nem dados do perfil', async () => {
  const state = createInitialData().characters.lire;
  const code = await encodeCharacterBuild('lire', 'Lire', state);
  const url = new URL(buildLink(code, new URL('https://example.org/tracker/?nick=Bruno#antigo')));
  expect(url.search).toBe('');
  expect(url.pathname).toBe('/tracker/');
  expect(url.hash).toBe('#build=' + code);
  expect((await decodeCharacterBuild(readBuildHash(url.hash))).characterId).toBe('lire');
  expect(buildLink(code, new URL('http://localhost:5173/gc-tracker/'))).not.toContain('localhost');
  expect(readBuildHash('#outro')).toBeNull();
  expect(() => readBuildHash('#build=GCB3:')).toThrow();
  expect(() => readBuildHash('#build=GCB3:abc&other=1')).toThrow();
});

it('ordena a imagem pelo AT sem reordenar a tela', () => {
  const rows = [10, 50, 20].map(totalAttack => ({ stats: { totalAttack } }));
  expect(rankRows(rows).map(r => r.stats.totalAttack)).toEqual([50, 20, 10]);
  expect(rows[0].stats.totalAttack).toBe(10);
});

it('limita campos, trata cores inválidas e omite dados opcionais', () => {
  expect(signature(shareStyle())).toBe('');
  const style = shareStyle({ nickname: ' Bruno ', guild: 'Teste', server: 'BR', accent: 'invalid' });
  expect(signature(style)).toBe('Bruno   ·   [Teste]   ·   BR');
  expect(style.accent).toBe(shareStyle().accent);
  expect(shareStyle({ guild: 'x'.repeat(60) }).guild).toHaveLength(24);
});
