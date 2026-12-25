import { useCallback, useState } from 'react';

import { useGameSounds, type GameSounds, type SoundBank } from '../audio/useGameSounds';
import { useGameSession, type GameEngine, type Session } from '../session/session';
import { useGameShell, type GameShell } from './useGameShell';

export type Menu = 'titre' | 'preparation';

export interface GameApp<S, A, B extends SoundBank> {
  menu: Menu;
  goTo: (menu: Menu) => void;
  session: Session<S, A>;
  shell: GameShell;
  sounds: GameSounds<B>;
  /** Son de touche pour TapSoundContext. */
  tapSound: (name?: string) => void;
  finished: boolean;
}

/** Assemble la plomberie commune à tous les jeux : menu, session, sons, sortie confirmée, retour Android. */
export function useGameApp<S, A, B extends SoundBank>(
  engine: GameEngine<S, A>,
  bank: B,
  options: {
    ambienceVolume?: number;
    /** Retour Android propre au jeu (fermer un panneau). Renvoie true si l'appui est géré. */
    onBack?: () => boolean;
  } = {},
): GameApp<S, A, B> {
  const [menu, goTo] = useState<Menu>('titre');
  const session = useGameSession(engine);
  const sounds = useGameSounds(bank, options.ambienceVolume);
  const { state, clear, suspend } = session;
  const finished = state !== null && engine.isFinished(state);

  const own = options.onBack;
  const onBack = useCallback(() => {
    if (own?.()) return true;
    if (finished) {
      clear();
      goTo('titre');
      return true;
    }
    if (state === null && menu === 'preparation') {
      goTo('titre');
      return true;
    }
    return false;
  }, [clear, finished, menu, own, state]);

  const onLeave = useCallback(() => {
    if (finished) clear();
    else suspend();
  }, [clear, finished, suspend]);

  const shell = useGameShell({ inProgress: state !== null && !finished, onBack, onLeave });
  const tapSound = useCallback((name = 'tap') => sounds.play(name as never), [sounds]);
  return { menu, goTo, session, shell, sounds, tapSound, finished };
}
