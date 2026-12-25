import { router } from 'expo-router';
import { useCallback, useEffect } from 'react';

import { addToHistory, getHistory, loadHistory } from '@/core/history';
import { drawFresh } from '@/core/deck';
import { haptic } from '@/core/haptics';
import { useSetup } from '@/core/session/setup';
import { GameFrame } from '@/core/shell/GameFrame';
import { useGameApp } from '@/core/shell/useGameApp';
import { BlindsCover } from './art';
import { ALL_WORDS, wordsFor } from './content/words';
import { createGame, DEFAULT_OPTIONS, engine, type State } from './logic/engine';
import { QuitDialog, Rules } from './overlays';
import {
  AnswerScreen, CluesScreen, CountScreen, DealScreen, DebateScreen, EndScreen, GuessScreen, IdentityScreen, SetupScreen, TitleScreen, VoteScreen, type PlayProps,
} from './screens';
import { sounds as bank } from './sounds';
import { T } from './theme';

const DECK = 'imposteur';

/** Un écran par étape et par joueur : la transition masque tout changement de main. */
function keyOf(s: State): string {
  switch (s.phase) {
    case 'distribution': return `distribution-${s.turn}`;
    case 'vote': return `vote-${s.round}-${s.runoff ? 2 : 1}-${s.options.voteMode === 'secret' ? s.turn : 0}`;
    default: return `${s.phase}-${s.round}-${s.runoff ? 2 : 1}`;
  }
}

export default function FauxFrere() {
  const app = useGameApp(engine, bank);
  const { session, shell, sounds, goTo } = app;
  const { state } = session;
  const setup = useSetup(engine.id, DEFAULT_OPTIONS, 3, 12);

  useEffect(() => {
    void loadHistory(DECK);
  }, []);

  const start = useCallback(() => {
    const pool = wordsFor(setup.options.categories);
    const [secret] = drawFresh(Math.random, pool, 1, getHistory(DECK), (w) => w.word);
    if (!secret) return;
    addToHistory(DECK, [secret.word], ALL_WORDS.length);
    session.start(createGame(setup.roster, setup.options, secret, Math.random));
  }, [session, setup.options, setup.roster]);

  // « Rejouer » garde exactement les joueurs de la partie qui vient de finir.
  const replay = useCallback(() => {
    if (!state) return;
    const [secret] = drawFresh(Math.random, wordsFor(state.options.categories), 1, getHistory(DECK), (w) => w.word);
    if (!secret) return;
    addToHistory(DECK, [secret.word], ALL_WORDS.length);
    session.start(createGame(state.players, state.options, secret, Math.random));
  }, [session, state]);

  const phase = state?.phase;
  const right = state?.guess?.right;
  useEffect(() => {
    if (phase === 'identite') {
      const timer = setTimeout(() => { sounds.play('reveal'); haptic('heavy'); }, 1450);
      return () => clearTimeout(timer);
    }
    if (phase === 'reponse') { sounds.play(right ? 'good' : 'error'); haptic(right ? 'success' : 'error'); }
    if (phase === 'fin') { sounds.play('victory'); haptic('success'); }
  }, [phase, right, sounds]);

  const screen = () => {
    if (!state) {
      return app.menu === 'titre' ? (
        <TitleScreen canResume={session.canResume} onPlay={() => goTo('preparation')} onResume={session.resume} onRules={shell.openRules} onQuit={shell.askQuit} />
      ) : (
        <SetupScreen setup={setup} onStart={start} onBack={() => goTo('titre')} onManage={() => router.push('/joueurs')} />
      );
    }
    const props: PlayProps = { state, dispatch: session.dispatch, sounds, onQuit: shell.askQuit, onRules: shell.openRules, resumed: session.resumed };
    switch (state.phase) {
      case 'distribution': return <DealScreen {...props} />;
      case 'indices': return <CluesScreen {...props} />;
      case 'debat': return <DebateScreen {...props} />;
      case 'vote': return <VoteScreen {...props} />;
      case 'depouillement': return <CountScreen {...props} />;
      case 'identite': return <IdentityScreen {...props} />;
      case 'devine': return <GuessScreen {...props} />;
      case 'reponse': return <AnswerScreen {...props} />;
      case 'fin':
        return (
          <EndScreen
            {...props}
            onReplay={replay}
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
      Cover={BlindsCover}
      fadeColor={T.black}
      rules={<Rules onClose={shell.closeRules} />}
      quit={<QuitDialog onStay={shell.cancelQuit} onLeave={shell.leave} />}
    >
      {screen()}
    </GameFrame>
  );
}
