import { describe, expect, it } from 'vitest';
import { createInitialData, sanitizeImportedData } from '../storage';
import { backupCharacters, exportCharacter, requireAccount, restoreCharacter } from '../characterBackup';

describe('backup por personagem', () => {
  it('isola a exportação e mantém os dois perfis em ambos os formatos', () => {
    const source = createInitialData();
    const target = createInitialData();
    Object.assign(source.characters.lire, {
      activeProfileIndex: 1,
      title: { name: 'Atual' },
      buildProfiles: [{ title: { name: 'Primeiro' } }, { title: { name: 'Segundo' } }],
    });
    const single = JSON.parse(JSON.stringify(exportCharacter(source, 'lire')));
    expect(single.characters).toBeUndefined();
    expect(single.accountCollections).toBeUndefined();
    expect(backupCharacters(single).map(c => c.id)).toEqual(['lire']);
    for (const raw of [single, source]) {
      const result = restoreCharacter(target, raw, 'lire');
      expect(result.characters.lire.title.name).toBe('Atual');
      expect(result.characters.lire.activeProfileIndex).toBe(1);
      expect(result.characters.lire.buildProfiles.map(p => p.title.name)).toEqual(['Primeiro', 'Segundo']);
      expect(result.characters.elesis).toBe(target.characters.elesis);
      expect(result.accountCollections).toBe(target.accountCollections);
      expect(result.attackHistory).toBe(target.attackHistory);
    }
    expect(sanitizeImportedData(source).characters.lire.buildProfiles[0].title.name).toBe('Primeiro');
  });

  it('reseta missões antigas sem perder saldo ou creditar novamente', () => {
    const data = createInitialData();
    data.characters.lire.weekly.voidArmor = true;
    data.characters.lire.voidCalc.armorFull = 15;
    const single = exportCharacter(data, 'lire');
    single.lastWeeklyResetMs -= 604800000;
    const result = restoreCharacter(createInitialData(), single, 'lire');
    expect(result.characters.lire.weekly.voidArmor).toBe(false);
    expect(result.characters.lire.voidCalc.armorFull).toBe(15);
  });

  it('rejeita arquivo errado, versão incompatível e troca de identidade', () => {
    const data = createInitialData();
    const single = exportCharacter(data, 'lire');
    expect(() => requireAccount(data)).not.toThrow();
    expect(() => requireAccount({ characters: { lire: data.characters.lire } })).toThrow();
    expect(() => requireAccount(single)).toThrow();
    expect(() => requireAccount({ characters: { lire: {} } })).toThrow();
    expect(() => backupCharacters({ ...single, version: 2 })).toThrow();
    expect(() => restoreCharacter(data, single, 'elesis')).toThrow();
  });
});
