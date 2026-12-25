import { router } from 'expo-router';
import { useCallback, useEffect } from 'react';

import { drawFresh } from '@/core/deck';
import { haptic } from '@/core/haptics';
import { addToHistory, getHistory, loadHistory } from '@/core/history';
import type { Player } from '@/core/players/types';
import { useSetup } from '@/core/session/setup';
import { GameFrame } from '@/core/shell/GameFrame';
import { useGameApp } from '@/core/shell/useGameApp';
import { FolderCover } from './art';
import { pairId, PAIRS } from './content/pairs';
import { createGame, DEFAULT_OPTIONS, engine, type Options, type State } from './logic/engine';
import { QuitDialog, Rules } from './overlays';
import {
  AnswerScreen, CluesScreen, CountScreen, DealScreen, DebateScreen, EndScreen, GuessScreen, ReportScreen, SetupScreen, TitleScreen, VerdictScreen, VoteScreen, type PlayProps,
} from './screens';
import { sounds as bank } from './sounds';
import { T } from './theme';

const DECK = 'undercover';

function keyOf(s: State): string {
  const base = `${s.mission}-${s.phase}-${s.round}`;
  if (s.phase === 'distribution') return `${base}-${s.turn}`;
  if (s.phase === 'vote') return `${base}-${s.runoff ? 2 : 1}-${s.options.voteMode === 'secret' ? s.turn : 0}`;
  if (s.phase === 'depouillement') return `${base}-${s.runoff ? 2 : 1}`;
  return base;
}

export default function DoubleFond() {
  const app = useGameApp(engine, bank);
  const { session, shell, sounds, goTo } = app;
  const { state } = session;
  const setup = useSetup(engine.id, DEFAULT_OPTIONS, 4, 12);

  useEffect(() => {
    void loadHistory(DECK);
  }, []);

  const launch = useCallback((players: Player[], options: Options, before?: State) => {
    const [pair] = drawFresh(Math.random, PAIRS, 1, getHistory(DECK), pairId);
    if (!pair) return;
    addToHistory(DECK, [pairId(pair)], PAIRS.length);
    session.start(createGame(players, options, pair, Math.random, before));
  }, [session]);

  const phase = state?.phase;
  const right = state?.guess?.right;
  useEffect(() => {
    if (phase === 'reponse') { sounds.play(right ? 'good' : 'error'); haptic(right ? 'success' : 'error'); }
    if (phase === 'bilan') sounds.play('shred', 0.7);
    if (phase === 'fin') { sounds.play('victory'); haptic('success'); }
  }, [phase, right, sounds]);

  const screen = () => {
    if (!state) {
      return app.menu === 'titre' ? (
        <TitleScreen canResume={session.canResume} onPlay={() => goTo('preparation')} onResume={session.resume} onRules={shell.openRules} onQuit={shell.askQuit} />
      ) : (
        <SetupScreen setup={setup} onStart={() => launch(setup.roster, setup.options)} onBack={() => goTo('titre')} onManage={() => router.push('/joueurs')} />
      );
    }
    const props: PlayProps = { state, dispatch: session.dispatch, sounds, onQuit: shell.askQuit, onRules: shell.openRules, resumed: session.resumed };
    switch (state.phase) {
      case 'distribution': return <DealScreen {...props} />;
      case 'indices': return <CluesScreen {...props} />;
      case 'debat': return <DebateScreen {...props} />;
      case 'vote': return <VoteScreen {...props} />;
      case 'depouillement': return <CountScreen {...props} />;
      case 'verdict': return <VerdictScreen {...props} />;
      case 'devine': return <GuessScreen {...props} />;
      case 'reponse': return <AnswerScreen {...props} />;
      case 'bilan': return <ReportScreen {...props} onNext={() => launch(state.players, state.options, state)} />;
      case 'fin':
        return (
          <EndScreen
            {...props}
            onReplay={() => launch(state.players, state.options)}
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
      Cover={FolderCover}
      fadeColor={T.kraft}
      coverMs={400}
      uncoverMs={420}
      holdMs={120}
      onCover={() => sounds.play('paper', 0.5)}
      rules={<Rules onClose={shell.closeRules} />}
      quit={<QuitDialog onStay={shell.cancelQuit} onLeave={shell.leave} />}
    >
      {screen()}
    </GameFrame>
  );
}
