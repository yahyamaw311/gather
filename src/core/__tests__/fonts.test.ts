import { loadEach } from '../ui/fonts';

jest.mock('expo-font', () => ({ loadAsync: jest.fn() }));

describe('chargement des polices', () => {
  it('réessaie seulement celles qui ont échoué', async () => {
    const calls: string[] = [];
    const missing = await loadEach(['a', 'b', 'c'], async (name) => {
      calls.push(name);
      if (name === 'b' && calls.filter((n) => n === 'b').length < 3) throw new Error('réseau');
    }, { wait: 0 });
    expect(missing).toEqual([]);
    expect(calls).toEqual(['a', 'b', 'c', 'b', 'b']);
  });

  it('charge les autres et rend la main quand une police reste introuvable', async () => {
    const loaded: string[] = [];
    const missing = await loadEach(['a', 'b', 'c'], async (name) => {
      if (name === 'a') throw new Error('absente');
      loaded.push(name);
    }, { tries: 2, wait: 0 });
    expect(missing).toEqual(['a']);
    expect(loaded).toEqual(['b', 'c']);
  });
});
