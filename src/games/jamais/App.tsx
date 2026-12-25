import { router } from 'expo-router';
import { useCallback, useEffect } from 'react';

import { drawNext } from '@/core/cards/custom';
import { useCustomCards } from '@/core/cards/useCustomCards';
import { haptic } from '@/core/haptics';
import { addToHistory, getHistory, loadHistory } from '@/core/history';
import type { Player } from '@/core/players/types';
import { useSetup } from '@/core/session/setup';
import { GameFrame } from '@/core/shell/GameFrame';
import { useGameApp } from '@/core/shell/useGameApp';
import { typo } from '@/i18n';
import { LeafCover } from './art';
import { CARDS, poolFor } from './content/cards';
import { createGame, DEFAULT_OPTIONS, engine, type Options, type State } from './logic/engine';
import { QuitDialog, Rules } from './overlays';
import { PlayScreen } from './PlayScreen';
import { CustomScreen, EndScreen, SetupScreen, SplashScreen, TitleScreen, useEditor, type PlayProps } from './screens';
import { sounds as bank } from './sounds';
import { T } from './theme';

const DECK = 'jamais';

export default function IleJamais() {
  const editor = useEditor();
  const app = useGameApp(engine, bank, { onBack: editor.back });
  const { session, shell, sounds, goTo } = app;
  const { state } = session;
  const setup = useSetup(engine.id, DEFAULT_OPTIONS, 3, 16);
  const custom = useCustomCards(engine.id);

  useEffect(() => {
    void loadHistory(DECK);
  }, []);
  const pick = useCallback((options: Options, used: readonly string[]) => {
    const card = drawNext(Math.random, poolFor(options.level), options.custom ? custom.cards : [], used, getHistory(DECK));
    if (!card.id.startsWith('perso-')) addToHistory(DECK, [card.id], CARDS.length);
    return { id: card.id, text: typo(card.text) };
  }, [custom.cards]);
  const draw = useCallback((s: State) => pick(s.options, s.used), [pick]);
  const start = (players: readonly Player[], options: Options) => session.start(createGame(players, options, pick(options, [])));

  const phase = state?.phase;
  useEffect(() => {
    if (phase === 'plouf') { sounds.play('reveal'); haptic('heavy'); }
    if (phase === 'fin') { sounds.play('victory'); haptic('success'); }
  }, [phase, sounds]);

  const screen = () => {
    if (!state) {
      if (editor.editing) return <CustomScreen custom={custom} onBack={editor.close} />;
      return app.menu === 'titre' ? (
        <TitleScreen canResume={session.canResume} onPlay={() => goTo('preparation')} onResume={session.resume} onRules={shell.openRules} onQuit={shell.askQuit} />
      ) : (
        <SetupScreen setup={setup} custom={custom} onStart={() => start(setup.roster, setup.options)} onBack={() => goTo('titre')} onManage={() => router.push('/joueurs')} onEdit={editor.open} />
      );
    }
    const props: PlayProps = { state, dispatch: session.dispatch, sounds, onQuit: shell.askQuit, onRules: shell.openRules };
    switch (state.phase) {
      case 'carte': return <PlayScreen {...props} draw={draw} />;
      case 'plouf': return <SplashScreen {...props} />;
      case 'fin':
        return (
          <EndScreen
            {...props}
            onReplay={() => start(state.players, state.options)}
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
      screenKey={state ? (state.phase === 'plouf' ? `plouf-${state.out.length}` : state.phase) : editor.editing ? 'cartes' : app.menu}
      Cover={LeafCover}
      fadeColor={T.jungle}
      coverMs={440}
      uncoverMs={480}
      holdMs={60}
      rules={<Rules onClose={shell.closeRules} />}
      quit={<QuitDialog onStay={shell.cancelQuit} onLeave={shell.leave} />}
    >
      {screen()}
    </GameFrame>
  );
}
