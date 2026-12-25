import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { FadeIn, FadeOut } from 'react-native-reanimated';

import { drawFresh } from '@/core/deck';
import { haptic } from '@/core/haptics';
import { addToHistory, getHistory, loadHistory } from '@/core/history';
import type { Player } from '@/core/players/types';
import { useSetup } from '@/core/session/setup';
import { GameFrame } from '@/core/shell/GameFrame';
import { useGameApp } from '@/core/shell/useGameApp';
import { Enter } from '@/core/ui/Enter';
import { TapSoundContext } from '@/core/ui/sound-context';
import { PlaneCover } from './art';
import { PLACES } from './content/places';
import { createGame, DEFAULT_OPTIONS, engine, type Options, type State } from './logic/engine';
import { PlacesOverlay, QuitDialog, Rules } from './overlays';
import {
  AccuseScreen, BoardingScreen, ClaimScreen, EndScreen, FinalScreen, GuessScreen, QuestionsScreen, ReportScreen, ResultScreen, SetupScreen, TitleScreen, VerdictScreen, VoteScreen, type PlayProps,
} from './screens';
import { sounds as bank } from './sounds';

const DECK = 'espion';

function keyOf(s: State): string {
  const base = `${s.trip}-${s.phase}`;
  if (s.phase === 'embarquement') return `${base}-${s.turn}`;
  if (s.phase === 'final') return `${base}-${s.runoff ? 2 : 1}`;
  return base;
}

export default function TerraIncognito() {
  const [places, setPlaces] = useState(false);
  const onBack = useCallback(() => {
    if (places) setPlaces(false);
    return places;
  }, [places]);
  const app = useGameApp(engine, bank, { onBack });
  const { session, shell, sounds, goTo } = app;
  const { state } = session;
  const setup = useSetup(engine.id, DEFAULT_OPTIONS, 4, 10);
  // Le temps peut s'écouler pendant que la liste est ouverte.
  if (places && state?.phase !== 'questions') setPlaces(false);

  useEffect(() => {
    void loadHistory(DECK);
  }, []);

  const launch = useCallback((players: Player[], options: Options, before?: State) => {
    const [place] = drawFresh(Math.random, PLACES, 1, getHistory(DECK), (p) => p.id);
    if (!place) return;
    addToHistory(DECK, [place.id], PLACES.length);
    session.start(createGame(players, options, place, PLACES, Math.random, before));
  }, [session]);

  const phase = state?.phase;
  const winner = state?.winner;
  useEffect(() => {
    if (phase === 'final') { sounds.play('chime'); haptic('heavy'); }
    if (phase === 'bilan') { sounds.play(winner === 'voyageurs' ? 'good' : 'error'); haptic('medium'); }
    if (phase === 'fin') { sounds.play('victory'); haptic('success'); }
  }, [phase, winner, sounds]);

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
      case 'embarquement': return <BoardingScreen {...props} />;
      case 'questions': return <QuestionsScreen {...props} onPlaces={() => setPlaces(true)} />;
      case 'accuse': return <AccuseScreen {...props} />;
      case 'vote': return <VoteScreen {...props} />;
      case 'resultat': return <ResultScreen {...props} />;
      case 'final': return <FinalScreen {...props} />;
      case 'verdict': return <VerdictScreen {...props} />;
      case 'devoile': return <ClaimScreen {...props} />;
      case 'devine': return <GuessScreen {...props} />;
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
    <>
      <GameFrame
        shell={shell}
        tapSound={app.tapSound}
        screenKey={state ? keyOf(state) : app.menu}
        Cover={PlaneCover}
        fadeColor="#3E93A6"
        coverMs={460}
        uncoverMs={460}
        holdMs={40}
        onCover={() => sounds.play('plane', 0.35)}
        rules={<Rules onClose={shell.closeRules} />}
        quit={<QuitDialog onStay={shell.cancelQuit} onLeave={shell.leave} />}
      >
        {screen()}
      </GameFrame>
      {places && state?.phase === 'questions' ? (
        <Enter entering={FadeIn.duration(160)} exiting={FadeOut.duration(120)} style={styles.over} accessibilityViewIsModal>
          <TapSoundContext.Provider value={app.tapSound}><PlacesOverlay board={state.board} onClose={() => setPlaces(false)} /></TapSoundContext.Provider>
        </Enter>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({ over: { ...StyleSheet.absoluteFill, zIndex: 4 } });
