import { router } from 'expo-router';
import { useCallback, useEffect } from 'react';

import { drawFresh } from '@/core/deck';
import { haptic } from '@/core/haptics';
import { addToHistory, getHistory, loadHistory } from '@/core/history';
import { useSetup } from '@/core/session/setup';
import { GameFrame } from '@/core/shell/GameFrame';
import { useGameApp } from '@/core/shell/useGameApp';
import { SlamCover } from './art';
import { CARDS } from './content/cards';
import { createGame, DEFAULT_OPTIONS, engine } from './logic/engine';
import { QuitDialog, Rules } from './overlays';
import { EndScreen, LiveScreen, ReadyScreen, RecapScreen, SetupScreen, TitleScreen, type PlayProps, type SetupOptions } from './screens';
import { sounds as bank } from './sounds';
import { T } from './theme';

const DECK = 'interdits';
const DEFAULTS: SetupOptions = { ...DEFAULT_OPTIONS, teams: [], teamCount: 2 };

export default function Bzzt() {
  const app = useGameApp(engine, bank);
  const { session, shell, sounds, goTo } = app;
  const { state } = session;
  const setup = useSetup(engine.id, DEFAULTS, 4, 16);

  useEffect(() => {
    void loadHistory(DECK);
  }, []);
  const go = useCallback(() => {
    session.dispatch({ t: 'go', words: drawFresh(Math.random, CARDS, 40, getHistory(DECK), (c) => c.word).map((c) => c.word) });
  }, [session]);

  const phase = state?.phase;
  useEffect(() => {
    if (phase === 'bilan') { sounds.play('end'); haptic('heavy'); }
    if (phase === 'fin') { sounds.play('victory'); haptic('success'); }
  }, [phase, sounds]);
  // Seules les cartes vraiment montrées comptent comme récentes.
  const shown = phase === 'bilan' ? state!.cards.map((c) => c.word).join('|') : '';
  useEffect(() => {
    if (shown) addToHistory(DECK, shown.split('|'), CARDS.length);
  }, [shown]);

  const screen = () => {
    if (!state) {
      return app.menu === 'titre' ? (
        <TitleScreen canResume={session.canResume} onPlay={() => goTo('preparation')} onResume={session.resume} onRules={shell.openRules} onQuit={shell.askQuit} />
      ) : (
        <SetupScreen
          setup={setup}
          onStart={(teams) => {
            const { seconds, passes, rounds } = setup.options;
            session.start(createGame(setup.roster, teams, { seconds, passes, rounds }));
          }}
          onBack={() => goTo('titre')}
          onManage={() => router.push('/joueurs')}
        />
      );
    }
    const props: PlayProps = { state, dispatch: session.dispatch, sounds, onQuit: shell.askQuit, onRules: shell.openRules, resumed: session.resumed };
    switch (state.phase) {
      case 'pret': return <ReadyScreen {...props} onGo={go} />;
      case 'jeu': return <LiveScreen {...props} />;
      case 'bilan': return <RecapScreen {...props} />;
      case 'fin':
        return (
          <EndScreen
            {...props}
            onReplay={() => session.start(createGame(state.players, state.teams, state.options))}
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
      screenKey={state ? `${state.turn}-${state.phase}-${state.extra}` : app.menu}
      Cover={SlamCover}
      fadeColor={T.cyan}
      coverMs={360}
      uncoverMs={400}
      holdMs={120}
      onCover={() => sounds.play('reveal', 0.45)}
      rules={<Rules onClose={shell.closeRules} />}
      quit={<QuitDialog onStay={shell.cancelQuit} onLeave={shell.leave} />}
    >
      {screen()}
    </GameFrame>
  );
}
