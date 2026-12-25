import { useEffect, useMemo } from 'react';

import { audio, type SoundSource } from './engine';

/** Les sept sons que chaque jeu doit fournir ; il peut en ajouter d'autres. */
export interface RequiredSounds {
  ambience: SoundSource;
  tap: SoundSource;
  reveal: SoundSource;
  tick: SoundSource;
  good: SoundSource;
  error: SoundSource;
  victory: SoundSource;
}
export type SoundBank = RequiredSounds & Record<string, SoundSource>;

export interface GameSounds<B extends SoundBank> {
  play: (name: Exclude<keyof B, 'ambience'>, volume?: number) => void;
  stop: (name: keyof B) => void;
}

const VOLUME = 0.45;

export function useGameSounds<B extends SoundBank>(bank: B, ambienceVolume = VOLUME): GameSounds<B> {
  useEffect(() => {
    const effects = Object.entries(bank)
      .filter(([name]) => !name.startsWith('ambience'))
      .map(([, source]) => source);
    audio.load(effects);
    audio.setAmbience(bank.ambience, ambienceVolume);
    return () => {
      audio.setAmbience(null, 0, 350);
      audio.unload(effects);
    };
  }, [bank, ambienceVolume]);

  return useMemo(
    () => ({
      play: (name, volume = 1) => audio.play(bank[name as string] as SoundSource, volume),
      stop: (name) => audio.stop(bank[name as string] as SoundSource),
    }),
    [bank],
  );
}
