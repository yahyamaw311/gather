import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler } from 'react-native';

import { useLaunch } from './launch';

interface ShellOptions {
  /** Une partie est en cours : écran maintenu allumé, sortie confirmée. */
  inProgress: boolean;
  /** Retour propre au jeu (fermer une page, revenir au titre). Renvoie true si l'appui est géré. */
  onBack?: () => boolean;
}

export interface GameShell {
  quitting: boolean;
  askQuit: () => void;
  cancelQuit: () => void;
  leave: () => void;
  rulesOpen: boolean;
  openRules: () => void;
  closeRules: () => void;
}

export function useGameShell({ inProgress, onBack }: ShellOptions): GameShell {
  const { close } = useLaunch();
  const [quitting, setQuitting] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);

  // La partie est enregistrée à chaque action : il n'y a rien à ranger. On laisse l'écran tel quel jusqu'à son
  // démontage ; le changer en même temps que la navigation fait planter Reanimated sur Android.
  const leave = close;

  const askQuit = useCallback(() => {
    if (inProgress) setQuitting(true);
    else leave();
  }, [inProgress, leave]);

  const back = useRef<() => boolean>(() => false);
  useEffect(() => {
    back.current = () => {
      if (quitting) setQuitting(false);
      else if (rulesOpen) setRulesOpen(false);
      else if (!onBack?.()) askQuit();
      return true;
    };
  });
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => back.current());
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!inProgress) return;
    const tag = 'gather-partie';
    activateKeepAwakeAsync(tag).catch(() => undefined);
    return () => {
      deactivateKeepAwake(tag).catch(() => undefined);
    };
  }, [inProgress]);

  const cancelQuit = useCallback(() => setQuitting(false), []);
  const openRules = useCallback(() => setRulesOpen(true), []);
  const closeRules = useCallback(() => setRulesOpen(false), []);

  return useMemo(
    () => ({ quitting, askQuit, cancelQuit, leave, rulesOpen, openRules, closeRules }),
    [quitting, askQuit, cancelQuit, leave, rulesOpen, openRules, closeRules],
  );
}
