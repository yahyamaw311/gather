import { router } from 'expo-router';
import { useCallback, useEffect } from 'react';

import { drawFresh } from '@/core/deck';
import { haptic } from '@/core/haptics';
import { addToHistory, getHistory, loadHistory } from '@/core/history';
import { shuffle } from '@/core/random';
import { useSetup } from '@/core/session/setup';
import { GameFrame } from '@/core/shell/GameFrame';
import { useGameApp } from '@/core/shell/useGameApp';
import { leaders, type Teams } from '@/core/teams';
import type { Player } from '@/core/players/types';
import { CurtainCover } from './art';
import { CARDS } from './content/cards';
import { createGame, DEFAULT_OPTIONS, engine, foundCount, totals, type Options } from './logic/engine';
import { QuitDialog, Rules } from './overlays';
import { ActScreen, EndScreen, IntermissionScreen, LiveScreen, ReadyScreen, RecapScreen, SetupScreen, TitleScreen, type PlayProps, type SetupOptions } from './screens';
import { sounds as bank } from './sounds';
import { T } from './theme';

const DECK = 'mimes';
const DEFAULTS: SetupOptions = { ...DEFAULT_OPTIONS, teams: [], teamCount: 2 };

export default function TroisCoups() {
  const app = useGameApp(engine, bank);
  const { session, shell, sounds, goTo } = app;
  const { state } = session;
  const setup = useSetup(engine.id, DEFAULTS, 4, 16);

  useEffect(() => {
    void loadHistory(DECK);
  }, []);
  const start = useCallback((players: readonly Player[], teams: Teams, options: Options) => {
    const deck = drawFresh(Math.random, CARDS, options.cards, getHistory(DECK), (c) => c.text).map((c) => c.text);
    addToHistory(DECK, deck, CARDS.length);
    session.start(createGame(players, teams, deck, options));
  }, [session]);

  const phase = state?.phase;
  const gain = state && phase === 'bilan' ? foundCount(state) > 0 : false;
  const tie = state && phase === 'fin' ? leaders(totals(state)).length > 1 : false;
  useEffect(() => {
    if (phase === 'acte') sounds.play('threeKnocks');
    if (phase === 'bilan') { sounds.play('gong', 0.8); haptic('heavy'); }
    if (phase === 'entracte') sounds.play('applause', 0.8);
    if (phase === 'fin') { sounds.play(tie ? 'reveal' : 'victory'); haptic('success'); }
  }, [phase, sounds, tie]);
  useEffect(() => {
    if (!gain) return;
    const timer = setTimeout(() => sounds.play('applause', 0.55), 700);
    return () => clearTimeout(timer);
  }, [gain, sounds]);

  const screen = () => {
    if (!state) {
      return app.menu === 'titre' ? (
        <TitleScreen canResume={session.canResume} onPlay={() => goTo('preparation')} onResume={session.resume} onRules={shell.openRules} onQuit={shell.askQuit} />
      ) : (
        <SetupScreen setup={setup} onStart={(teams) => start(setup.roster, teams, { seconds: setup.options.seconds, cards: setup.options.cards })} onBack={() => goTo('titre')} onManage={() => router.push('/joueurs')} />
      );
    }
    const props: PlayProps = { state, dispatch: session.dispatch, sounds, onQuit: shell.askQuit, onRules: shell.openRules, resumed: session.resumed };
    switch (state.phase) {
      case 'acte': return <ActScreen {...props} onRaise={() => session.dispatch({ t: 'rideau', pile: shuffle(Math.random, state.deck) })} />;
      case 'pret': return <ReadyScreen {...props} />;
      case 'jeu': return <LiveScreen {...props} />;
      case 'bilan': return <RecapScreen {...props} />;
      case 'entracte': return <IntermissionScreen {...props} />;
      case 'fin':
        return (
          <EndScreen
            {...props}
            onReplay={() => start(state.players, state.teams, state.options)}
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
      screenKey={state ? `${state.act}-${state.passages.join('.')}-${state.phase}` : app.menu}
      Cover={CurtainCover}
      fadeColor={T.velvetDark}
      coverMs={480}
      uncoverMs={560}
      holdMs={90}
      onCover={() => sounds.play('curtain', 0.5)}
      rules={<Rules onClose={shell.closeRules} />}
      quit={<QuitDialog onStay={shell.cancelQuit} onLeave={shell.leave} />}
    >
      {screen()}
    </GameFrame>
  );
}
