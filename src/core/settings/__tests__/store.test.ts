import AsyncStorage from '@react-native-async-storage/async-storage';

import { IMAGE_SLOTS, hasImage, imageFor } from '@/assets/images';
import { ART_STYLES } from '@/assets/images-par-style';
import { useSettings } from '../store';

const KEY = 'gather/settings';
const saved = async () => JSON.parse((await AsyncStorage.getItem(KEY))!).state;

describe("style d'images", () => {
  test('des réglages enregistrés avant les styles prennent celui de départ et gardent le reste', async () => {
    await AsyncStorage.setItem(KEY, JSON.stringify({ state: { music: false, favorites: ['jamais'] }, version: 1 }));
    await useSettings.persist.rehydrate();
    expect(useSettings.getState()).toMatchObject({ artStyle: 'pellicule', music: false, effects: true, favorites: ['jamais'] });
  });

  test('le choix est enregistré et retrouvé', async () => {
    useSettings.getState().set({ artStyle: 'serigraphie' });
    await Promise.resolve();
    expect((await saved()).artStyle).toBe('serigraphie');
    const written = (await AsyncStorage.getItem(KEY))!;
    useSettings.setState({ artStyle: 'pellicule' });
    await AsyncStorage.setItem(KEY, written);
    await useSettings.persist.rehydrate();
    expect(useSettings.getState().artStyle).toBe('serigraphie');
  });

  test('chaque emplacement a une image dans chaque style', () => {
    for (const slot of IMAGE_SLOTS) {
      expect(hasImage(slot)).toBe(true);
      for (const style of ART_STYLES) expect(imageFor(slot, style)).not.toBeNull();
    }
  });
});
