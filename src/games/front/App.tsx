import { router } from 'expo-router';
import { useCallback, useEffect } from 'react';

import { drawFresh } from '@/core/deck';
import { haptic } from '@/core/haptics';
import { addToHistory, getHistory, loadHistory } from '@/core/history';
import { useSetup } from '@/core/session/setup';
import { GameFrame } from '@/core/shell/GameFrame';
import { Landscape, useLandscapeLock } from '@/core/shell/landscape';
import { useGameApp } from '@/core/shell/useGameApp';
import { RingsCover } from './art';
import { WORDS, wordsIn } from './content/words';
import { createGame, DEFAULT_OPTIONS, engine, type State } from './logic/engine';
import { QuitDialog, Rules } from './overlays';
import { EndScreen, LiveScreen, ReadyScreen, RecapScreen, SetupScreen, TitleScreen, type PlayProps } from './screens';
import { sounds as bank } from './sounds';
import { T } from './theme';
import { useLowSide, useTilt } from './useTilt';

const DECK = 'front';
const COVER_MS = 420;

function keyOf(s: State): string {
  // Décompte et jeu partagent le même écran : rien ne doit masquer le premier mot.
  return `${s.turn}-${s.phase === 'jeu' || s.phase === 'decompte' ? 'direct' : s.phase}`;
}

export default function TeteDAffiche() {
  const app = useGameApp(engine, bank);
  const { session, shell, sounds, goTo } = app;
  const { state } = session;
  const setup = useSetup(engine.id, DEFAULT_OPTIONS, 2, 16);
  // Les coulisses sont en portrait, l'émission en paysage.
  const onAir = state !== null;
  const turning = useLandscapeLock(onAir, COVER_MS);
  const phase = state?.phase;
  const side = useLowSide(onAir && phase !== 'jeu' && phase !== 'decompte');
  const sensor = useTilt('off', () => undefined);

  useEffect(() => {
    void loadHistory(DECK);
  }, []);

  const go = useCallback(() => {
    if (!state) return;
    const pool = wordsIn(state.options.categories);
    session.dispatch({ t: 'go', words: drawFresh(Math.random, pool, 60, getHistory(DECK), (w) => w.text).map((w) => w.text) });
  }, [session, state]);

  useEffect(() => {
    if (phase === 'bilan') { sounds.play('end'); haptic('heavy'); }
    if (phase === 'fin') { sounds.play('victory'); haptic('success'); }
  }, [phase, sounds]);
  // Seuls les mots vraiment montrés comptent comme récents.
  const shown = phase === 'bilan' ? state!.cards.map((c) => c.word).join('|') : '';
  useEffect(() => {
    if (shown) addToHistory(DECK, shown.split('|'), WORDS.length);
  }, [shown]);

  const screen = () => {
    if (!state) {
      return app.menu === 'titre' ? (
        <TitleScreen canResume={session.canResume} onPlay={() => goTo('preparation')} onResume={session.resume} onRules={shell.openRules} onQuit={shell.askQuit} />
      ) : (
        <SetupScreen setup={setup} onStart={() => session.start(createGame(setup.roster, setup.options))} onBack={() => goTo('titre')} onManage={() => router.push('/joueurs')} />
      );
    }
    const props: PlayProps = { state, dispatch: session.dispatch, sounds, onQuit: shell.askQuit, onRules: shell.openRules, resumed: session.resumed };
    switch (state.phase) {
      case 'pret': return <ReadyScreen {...props} onGo={go} sensor={sensor} />;
      case 'decompte':
      case 'jeu': return <LiveScreen {...props} />;
      case 'bilan': return <RecapScreen {...props} />;
      case 'fin':
        return (
          <EndScreen
            {...props}
            onReplay={() => session.start(createGame(state.players, state.options))}
            onSetup={() => { session.clear(); goTo('preparation'); }}
            onQuit={() => { session.clear(); goTo('titre'); }}
          />
        );
    }
  };

  return (
    <GameFrame
      shell={shell}
      tapSound={app.tapSound}
      screenKey={state ? keyOf(state) : app.menu}
      Cover={RingsCover}
      fadeColor={T.deep}
      coverMs={COVER_MS}
      uncoverMs={420}
      // Le système tourne l'écran sous le rideau.
      holdMs={turning ? 420 : 40}
      onCover={() => sounds.play('reveal', 0.4)}
      rules={<Landscape on={onAir} side={side}><Rules onClose={shell.closeRules} /></Landscape>}
      quit={<Landscape on={onAir} side={side}><QuitDialog onStay={shell.cancelQuit} onLeave={shell.leave} /></Landscape>}
    >
      <Landscape on={onAir} side={side}>{screen()}</Landscape>
    </GameFrame>
  );
}
