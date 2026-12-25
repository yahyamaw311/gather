import { router } from 'expo-router';
import { useCallback, useEffect } from 'react';

import { drawNext } from '@/core/cards/custom';
import { useCustomCards } from '@/core/cards/useCustomCards';
import { haptic } from '@/core/haptics';
import { addToHistory, getHistory, loadHistory } from '@/core/history';
import { useSetup } from '@/core/session/setup';
import { GameFrame } from '@/core/shell/GameFrame';
import { useGameApp } from '@/core/shell/useGameApp';
import { typo } from '@/i18n';
import { IrisCover } from './art';
import { CARDS, poolFor } from './content/cards';
import { createGame, DEFAULT_OPTIONS, engine, personalize, type Kind } from './logic/engine';
import { QuitDialog, Rules } from './overlays';
import { CustomScreen, EndScreen, SetupScreen, TitleScreen, TurnScreen, useEditor, type PlayProps } from './screens';
import { sounds as bank } from './sounds';
import { SpinScreen } from './SpinScreen';
import { T } from './theme';

const DECK = 'action-verite';

export default function TourneMinuit() {
  const editor = useEditor();
  const app = useGameApp(engine, bank, { onBack: editor.back });
  const { session, shell, sounds, goTo } = app;
  const { state } = session;
  const setup = useSetup(engine.id, DEFAULT_OPTIONS, 2, 16);
  const custom = useCustomCards(engine.id);

  useEffect(() => {
    void loadHistory(DECK);
  }, []);
  const draw = useCallback((kind: Kind) => {
    const s = state!;
    const mine = s.options.custom ? custom.cards.filter((c) => c.kind === kind) : [];
    const card = drawNext(Math.random, poolFor(kind, s.options.level), mine, s.used, getHistory(DECK));
    if (!card.id.startsWith('perso-')) addToHistory(DECK, [card.id], CARDS.length);
    return { id: card.id, text: typo(personalize(Math.random, card.text, s.players, s.current!)) };
  }, [custom.cards, state]);

  const phase = state?.phase;
  useEffect(() => {
    if (phase === 'fin') { sounds.play('victory'); haptic('success'); }
  }, [phase, sounds]);

  const screen = () => {
    if (!state) {
      if (editor.editing) return <CustomScreen custom={custom} onBack={editor.close} />;
      return app.menu === 'titre' ? (
        <TitleScreen canResume={session.canResume} onPlay={() => goTo('preparation')} onResume={session.resume} onRules={shell.openRules} onQuit={shell.askQuit} />
      ) : (
        <SetupScreen setup={setup} custom={custom} onStart={() => session.start(createGame(setup.roster, setup.options))} onBack={() => goTo('titre')} onManage={() => router.push('/joueurs')} onEdit={editor.open} />
      );
    }
    const props: PlayProps = { state, dispatch: session.dispatch, sounds, onQuit: shell.askQuit, onRules: shell.openRules };
    switch (state.phase) {
      case 'tirage': return <SpinScreen {...props} />;
      case 'choix':
      case 'carte':
        return (
          <TurnScreen
            {...props}
            onKind={(kind) => { sounds.play('reveal'); session.dispatch({ t: 'pioche', kind, card: draw(kind) }); }}
            onOther={() => { sounds.play('reveal'); session.dispatch({ t: 'echange', card: draw(state.card!.kind) }); }}
          />
        );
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
      screenKey={state ? `${state.turn}-${state.phase === 'carte' ? 'choix' : state.phase}` : editor.editing ? 'cartes' : app.menu}
      Cover={IrisCover}
      fadeColor={T.orange}
      coverMs={380}
      uncoverMs={420}
      holdMs={40}
      rules={<Rules onClose={shell.closeRules} />}
      quit={<QuitDialog onStay={shell.cancelQuit} onLeave={shell.leave} />}
    >
      {screen()}
    </GameFrame>
  );
}
