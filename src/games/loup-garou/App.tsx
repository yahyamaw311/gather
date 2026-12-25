import { router } from 'expo-router';
import { useCallback, useEffect } from 'react';

import { audio } from '@/core/audio/engine';
import { haptic } from '@/core/haptics';
import type { Player } from '@/core/players/types';
import { useSetup } from '@/core/session/setup';
import { GameFrame } from '@/core/shell/GameFrame';
import { useGameApp } from '@/core/shell/useGameApp';
import { MistCover } from './art';
import { createGame, DEFAULT_OPTIONS, engine, type Options, type State } from './logic/engine';
import { MAX_PLAYERS, MIN_PLAYERS } from './logic/roles';
import { NightScreen } from './night';
import { QuitDialog, Rules } from './overlays';
import {
  AnnounceScreen, compositionFor, CountScreen, DealScreen, DebateScreen, EndScreen, HunterScreen, LettersScreen, SetupScreen, TitleScreen, VoteScreen, type PlayProps,
} from './screens';
import { sounds as bank } from './sounds';

/** L'ambiance de nuit est plus forte : elle couvre les gestes autour de la table. */
const NIGHT_VOLUME = 0.75;
const DAY_VOLUME = 0.4;

function keyOf(s: State): string {
  switch (s.phase) {
    case 'distribution': case 'lettres': return `${s.phase}-${s.turn}`;
    // Le prologue de Cupidon et la première nuit sont deux scènes distinctes.
    case 'nuit': return `nuit-${s.day}-${s.steps[0] === 'cupidon' ? 'prologue' : 'nuit'}`;
    case 'vote': return `vote-${s.day}-${s.runoff ? 2 : 1}-${s.options.voteMode === 'secret' ? s.turn : 0}`;
    case 'annonce': return `annonce-${s.day}-${s.announce?.kind}`;
    default: return `${s.phase}-${s.day}-${s.runoff ? 2 : 1}`;
  }
}

export default function Valbrume() {
  const app = useGameApp(engine, bank, { ambienceVolume: NIGHT_VOLUME });
  const { session, shell, sounds, goTo } = app;
  const { state } = session;
  const setup = useSetup(engine.id, DEFAULT_OPTIONS, MIN_PLAYERS, MAX_PLAYERS);

  const launch = useCallback((players: Player[], options: Options) => {
    session.start(createGame(players, { ...options, composition: compositionFor(options, players.length) }, Math.random));
  }, [session]);

  const phase = state?.phase;
  const winner = state?.winner;
  const daylight = phase === 'annonce' || phase === 'chasseur' || phase === 'debat' || phase === 'vote' || phase === 'depouillement' || winner === 'village' || winner === 'amoureux';
  useEffect(() => {
    audio.setAmbience(daylight ? bank.ambienceJour : bank.ambience, daylight ? DAY_VOLUME : NIGHT_VOLUME, 1600);
  }, [daylight]);

  useEffect(() => {
    if (phase !== 'fin') return;
    sounds.play(winner === 'loups' || winner === 'personne' ? 'victoryLoups' : 'victory');
    haptic('success');
  }, [phase, sounds, winner]);

  const screen = () => {
    if (!state) {
      return app.menu === 'titre' ? (
        <TitleScreen canResume={session.canResume} onPlay={() => goTo('preparation')} onResume={session.resume} onRules={shell.openRules} onQuit={shell.askQuit} />
      ) : (
        <SetupScreen setup={setup} onStart={() => launch(setup.roster, setup.options)} onBack={() => goTo('titre')} onManage={() => router.push('/joueurs')} />
      );
    }
    const props: PlayProps = {
      state, dispatch: session.dispatch, sounds, onQuit: shell.askQuit, onRules: shell.openRules,
      resumed: session.resumed, covered: shell.quitting || shell.rulesOpen,
    };
    switch (state.phase) {
      case 'distribution': return <DealScreen {...props} />;
      case 'nuit': return <NightScreen {...props} />;
      case 'lettres': return <LettersScreen {...props} />;
      case 'annonce': return <AnnounceScreen {...props} />;
      case 'chasseur': return <HunterScreen {...props} />;
      case 'debat': return <DebateScreen {...props} />;
      case 'vote': return <VoteScreen {...props} />;
      case 'depouillement': return <CountScreen {...props} />;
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
      Cover={MistCover}
      fadeColor="#8495BC"
      coverMs={560}
      uncoverMs={640}
      holdMs={80}
      rules={<Rules onClose={shell.closeRules} />}
      quit={<QuitDialog onStay={shell.cancelQuit} onLeave={shell.leave} />}
    >
      {screen()}
    </GameFrame>
  );
}
