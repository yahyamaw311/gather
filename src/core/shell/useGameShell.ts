import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler } from 'react-native';

import { useLaunch } from './launch';

interface ShellOptions {
  /** Une partie est en cours : écran maintenu allumé, sortie confirmée. */
  inProgress: boolean;
  /** Retour propre au jeu (fermer une page, revenir au titre). Renvoie true si l'appui est géré. */
  onBack?: () => boolean;
  /** Sauvegarde et quitte la partie avant de revenir au hub. */
  onLeave?: () => void;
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

export function useGameShell({ inProgress, onBack, onLeave }: ShellOptions): GameShell {
  const { close } = useLaunch();
  const [quitting, setQuitting] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);

  const leave = useCallback(() => {
    setQuitting(false);
    onLeave?.();
    close();
  }, [close, onLeave]);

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
