import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';

import { audio } from '@/core/audio/engine';
import { narrate, stopNarration } from '@/core/audio/narrator';
import { silenceHaptics } from '@/core/haptics';
import { useAppActive } from '@/core/session/useAppActive';
import { useSettings } from '@/core/settings/store';
import { Icon } from '@/core/ui/icons';
import { Tap } from '@/core/ui/Tap';
import { Txt } from '@/core/ui/Txt';
import { useScreen } from '@/core/ui/useScreen';
import { Candle } from './art';
import { RoleCard } from './cards';
import { currentStep, isAwake, targets, type NightStep, type State } from './logic/engine';
import type { RoleId } from './logic/roles';
import { nameOf, playerOf, Table, type PlayProps } from './parts';
import { Valley } from './scene';
import { S, voice } from './strings';
import { T } from './theme';
import { Arch, Crest, Page, Ribbon, Tale, Title, Token } from './ui';

const ROLE_OF: Record<NightStep, RoleId> = { cupidon: 'cupidon', garde: 'garde', voyante: 'voyante', loups: 'loup', sorciere: 'sorciere' };

type Opening = 'debut' | 'reprise' | 'suite';

/** Temps laissé à un rôle déjà éliminé : proche de celui d'une vraie personne, et jamais identique. */
function ghostDelay(step: NightStep): number {
  return step === 'sorciere' ? 9000 + Math.random() * 8000 : 7000 + Math.random() * 6000;
}
const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/**
 * La nuit entière. Un appel, une mise en arrière-plan ou une boîte ouverte interrompt la narration :
 * on revient à l'écran neutre « fermez les yeux », puis l'étape en cours est rappelée depuis le début.
 */
export function NightScreen(props: PlayProps) {
  const { state, sounds, onQuit, onRules, resumed, covered } = props;
  const active = useAppActive();
  const [run, setRun] = useState<{ opening: Opening; step: number; turn: number } | null>(null);
  const [turns, setTurns] = useState(0);
  if (run && (!active || covered)) setRun(null);
  const asleep = run !== null;

  useEffect(() => {
    if (!asleep) return;
    audio.muteEffects(true);
    silenceHaptics(true);
    return () => {
      audio.muteEffects(false);
      silenceHaptics(false);
      stopNarration();
    };
  }, [asleep]);

  const prologue = currentStep(state) === 'cupidon';
  if (!run) {
    const back = resumed || turns > 0 || state.step > 0;
    return (
      <Gate
        back={back}
        state={state}
        onQuit={onQuit}
        onRules={onRules}
        onGo={() => {
          if (!back) sounds.play('howl', 0.7);
          setTurns(turns + 1);
          setRun({ opening: back ? 'reprise' : 'debut', step: state.step, turn: turns });
        }}
      />
    );
  }
  return (
    <NightRun
      key={`${state.step}-${run.turn}`}
      {...props}
      opening={run.step === state.step ? run.opening : 'suite'}
      variant={state.day + (prologue ? 1 : 0)}
    />
  );
}

function Gate({ back, state, onGo, onQuit, onRules }: { back: boolean; state: State; onGo: () => void; onQuit: () => void; onRules: () => void }) {
  const narrator = useSettings((s) => s.narrator);
  const change = useSettings((s) => s.set);
  return (
    <Page
      scene={<Valley light={0} night={state.day} dim={0.2} />}
      crest={<Crest title={S.night(state.day)} onQuit={onQuit} onRules={onRules} />}
      foot={<Ribbon label={back ? S.gateAgain : S.gateGo} onPress={onGo} icon="play" silent testID="night-go" />}
      align="flex-end"
    >
      <Arch style={{ alignSelf: 'stretch' }}>
        <PhoneOnTable />
        <Title style={{ fontSize: 34, lineHeight: 38 }}>{back ? S.gateBack : S.gateTitle}</Title>
        <Tale>{back ? S.gateBackText : S.gateText}</Tale>
        {narrator ? null : (
          <View style={{ gap: 10, alignSelf: 'stretch' }}>
            <Tale style={{ color: '#FFD9A0' }}>{S.voiceOff}</Tale>
            <Ribbon small tone="nuit" icon="voice" label={S.voiceOn} onPress={() => change({ narrator: true })} />
          </View>
        )}
      </Arch>
    </Page>
  );
}

function PhoneOnTable() {
  return (
    <Svg width={150} height={92} viewBox="0 0 150 92">
      <Path d="M75 6C118 6 146 24 146 46S118 86 75 86 4 68 4 46 32 6 75 6Z" fill="#5A3620" stroke={T.gold} strokeWidth={2} />
      <Path d="M18 38Q75 14 132 38M12 52Q75 78 138 52" stroke="#7B4C2C" strokeWidth={3} fill="none" />
      <Path d="M52 38L84 26Q88 25 90 28L102 52Q103 55 100 57L70 69Q66 70 64 67L50 43Q49 39 52 38Z" fill="#0A0F24" stroke="#93A7CC" strokeWidth={2.5} />
      <Path d="M80 38a11 11 0 1 0 6 17a13 13 0 0 1-6-17Z" fill={T.moon} />
    </Svg>
  );
}

function NightRun({ state, dispatch, opening, variant, onQuit, onRules }: PlayProps & { opening: Opening; variant: number }) {
  const step = currentStep(state)!;
  const awake = isAwake(state, step);
  const [line, setLine] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let on = true;
    const lines: [string, number][] = [];
    if (opening === 'debut') lines.push([voice.begin(variant), 3600]);
    if (opening === 'reprise') lines.push([voice.again(), 3200]);
    if (opening === 'suite') lines.push([voice.sleep(state.steps[state.step - 1]!), 2600]);
    lines.push([voice.call(step, variant, state.options.composition.specials.includes('petite-fille')), 500]);
    void (async () => {
      for (const [text, after] of lines) {
        if (!on) return;
        setLine(text);
        await narrate(text);
        if (!on) return;
        await pause(after);
      }
      if (!on) return;
      if (awake) return setOpen(true);
      await pause(ghostDelay(step));
      if (on) dispatch({ t: 'passe' });
    })();
    return () => {
      on = false;
      stopNarration();
    };
    // L'étape est rejouée en entier à chaque montage, une seule fois.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.fill}>
      <Valley light={0} night={state.day} dim={0.52} still />
      <Crest title={S.night(state.day)} onQuit={onQuit} onRules={onRules} />
      {open ? (
        <Animated.View entering={FadeIn.duration(400)} style={styles.fill}>
          <NightAction state={state} dispatch={dispatch} step={step} />
        </Animated.View>
      ) : (
        <View style={styles.wait} testID="night-wait">
          <Candle size={120} />
          <Title style={{ fontSize: 34 }}>{S.asleep}</Title>
          <Tale style={{ maxWidth: 340, color: '#C9CFE0' }}>{line}</Tale>
        </View>
      )}
    </View>
  );
}

function NightAction({ state, dispatch, step }: { state: State; dispatch: PlayProps['dispatch']; step: NightStep }) {
  switch (step) {
    case 'cupidon': return <Cupid state={state} dispatch={dispatch} />;
    case 'sorciere': return <Witch state={state} dispatch={dispatch} />;
    case 'voyante': return state.night.vision ? <Vision state={state} dispatch={dispatch} id={state.night.vision} /> : <PickOne state={state} step={step} onPick={(id) => dispatch({ t: 'voyante', target: id })} />;
    case 'garde': return <PickOne state={state} step={step} onPick={(id) => dispatch({ t: 'garde', target: id })} note={state.lastProtected && !state.dead.includes(state.lastProtected) ? S.notTwice(nameOf(state, state.lastProtected)) : undefined} />;
    case 'loups': return <PickOne state={state} step={step} onPick={(id) => dispatch({ t: 'loups', target: id })} onNobody={() => dispatch({ t: 'loups', target: null })} />;
  }
}

function RoleHeader({ step, sub }: { step: NightStep; sub?: string }) {
  return (
    <View style={styles.header}>
      <RoleCard role={ROLE_OF[step]} width={62} />
      <View style={{ flexShrink: 1 }}>
        <Title style={{ fontSize: 32, lineHeight: 36, textAlign: 'left' }}>{S.ask[step]}</Title>
        {sub ? <Tale style={{ textAlign: 'left', fontSize: 17, lineHeight: 21 }}>{sub}</Tale> : null}
      </View>
    </View>
  );
}

function PickOne({ state, step, onPick, onNobody, note }: { state: State; step: NightStep; onPick: (id: string) => void; onNobody?: () => void; note?: string }) {
  const [id, setId] = useState<string | null>(null);
  return (
    <Page
      scene={null}
      foot={
        <>
          <Ribbon silent label={id ? `${S.confirm} : ${nameOf(state, id)}` : S.confirm} disabled={!id} onPress={() => id && onPick(id)} testID="night-ok" />
          {onNobody ? <Ribbon silent small tone="nuit" label={S.nobody} onPress={onNobody} testID="night-nobody" /> : null}
        </>
      }
    >
      <RoleHeader step={step} sub={note} />
      <Table state={state} ids={targets(state)} selected={id ? [id] : []} onToggle={setId} silent />
    </Page>
  );
}

function Cupid({ state, dispatch }: { state: State; dispatch: PlayProps['dispatch'] }) {
  const [pair, setPair] = useState<string[]>([]);
  const toggle = (id: string) => setPair((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id].slice(-2)));
  const [a, b] = pair;
  return (
    <Page
      scene={null}
      foot={<Ribbon silent label={a && b ? `${nameOf(state, a)} et ${nameOf(state, b)}` : S.confirm} icon="heart" disabled={!a || !b} onPress={() => a && b && dispatch({ t: 'cupidon', pair: [a, b] })} testID="night-ok" />}
    >
      <RoleHeader step="cupidon" sub={S.askCupid} />
      <Table state={state} ids={targets(state)} selected={pair} onToggle={toggle} silent />
    </Page>
  );
}

function Vision({ state, dispatch, id }: { state: State; dispatch: PlayProps['dispatch']; id: string }) {
  const { width, height } = useScreen();
  return (
    <Page scene={null} foot={<Ribbon silent label={S.close} onPress={() => dispatch({ t: 'passe' })} testID="night-close" />}>
      <Title>{S.seerSees(nameOf(state, id))}</Title>
      <Animated.View entering={FadeInDown.duration(450)} style={{ alignSelf: 'center' }} testID="vision">
        <RoleCard role={state.roles[id]!} width={Math.min(width * 0.58, height * 0.29, 250)} />
      </Animated.View>
    </Page>
  );
}

function Vial({ color, full, on, size }: { color: string; full: boolean; on: boolean; size: number }) {
  return (
    <Svg width={size} height={size * 1.2} viewBox="0 0 100 120">
      {on ? <Path d="M50 2A58 58 0 0 1 50 118A58 58 0 0 1 50 2Z" fill={color} opacity={0.22} /> : null}
      <Path d="M36 14H64V46L86 92Q90 112 70 114H30Q10 112 14 92L36 46Z" fill="#DDE6F5" opacity={0.22} stroke="#DDE6F5" strokeWidth={4} />
      {full ? <Path d="M26 74H74L82 94Q84 109 69 110H31Q16 109 18 94Z" fill={color} /> : null}
      {full ? <Path d="M34 84q6-5 10 0M56 98q6-5 10 0" stroke="#fff" strokeWidth={3} opacity={0.6} fill="none" strokeLinecap="round" /> : null}
      <Rect x={33} y={4} width={34} height={14} rx={4} fill="#8A5A2B" />
    </Svg>
  );
}

function Witch({ state, dispatch }: { state: State; dispatch: PlayProps['dispatch'] }) {
  const [heal, setHeal] = useState(false);
  const [poison, setPoison] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const prey = state.night.proie;
  const canHeal = state.potions.vie && prey !== null;
  if (picking) {
    return (
      <Page
        scene={null}
        foot={
          <>
            <Ribbon silent tone="sang" label={poison ? S.witchKillOn(nameOf(state, poison)) : S.witchKillPick} disabled={!poison} onPress={() => setPicking(false)} testID="witch-pick-ok" />
            <Ribbon silent small tone="nuit" label={S.witchBack} onPress={() => { setPoison(null); setPicking(false); }} />
          </>
        }
      >
        <RoleHeader step="sorciere" sub={S.witchKill} />
        <Table state={state} ids={targets(state)} selected={poison ? [poison] : []} onToggle={setPoison} silent />
      </Page>
    );
  }
  return (
    <Page
      scene={null}
      foot={<Ribbon silent label={heal || poison ? S.witchUse : S.witchNone} onPress={() => dispatch({ t: 'sorciere', heal, poison })} testID="night-ok" />}
    >
      <RoleHeader step="sorciere" sub={prey ? S.witchPrey(nameOf(state, prey)) : S.witchCalm} />
      {prey ? <View style={{ alignItems: 'center' }}><Token player={playerOf(state, prey)} size={92} on={heal} /></View> : null}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Tap sound={null} hapticKind={null} disabled={!canHeal} onPress={() => setHeal(!heal)} role="checkbox" checked={heal} label={S.witchHeal} style={[styles.vial, heal && { borderColor: '#57D37A' }, !canHeal && { opacity: 0.4 }]} testID="witch-heal">
          <Vial size={86} color="#57D37A" full={state.potions.vie} on={heal} />
          <Txt style={styles.vialTitle}>{S.witchHeal}</Txt>
          <Txt style={styles.vialText}>{state.potions.vie ? (prey ? S.witchHealOn(nameOf(state, prey)) : S.nobody) : S.witchEmpty}</Txt>
          {heal ? <View style={styles.checked}><Icon name="check" size={20} color={T.ink} weight={3.4} /></View> : null}
        </Tap>
        <Tap sound={null} hapticKind={null} disabled={!state.potions.mort} onPress={() => (poison ? setPoison(null) : setPicking(true))} role="checkbox" checked={poison !== null} label={S.witchKill} style={[styles.vial, poison !== null && { borderColor: '#E33B47' }, !state.potions.mort && { opacity: 0.4 }]} testID="witch-kill">
          <Vial size={86} color="#E33B47" full={state.potions.mort} on={poison !== null} />
          <Txt style={styles.vialTitle}>{S.witchKill}</Txt>
          <Txt style={styles.vialText}>{state.potions.mort ? (poison ? S.witchKillOn(nameOf(state, poison)) : S.witchKillPick) : S.witchEmpty}</Txt>
          {poison ? <View style={styles.checked}><Icon name="check" size={20} color={T.ink} weight={3.4} /></View> : null}
        </Tap>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  wait: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  vial: { flex: 1, alignItems: 'center', gap: 4, padding: 14, borderRadius: 18, borderWidth: 2.5, borderColor: '#5B6CA3', backgroundColor: 'rgba(10,15,36,0.85)' },
  vialTitle: { fontFamily: T.title, fontSize: 25, lineHeight: 29, color: T.moon, textAlign: 'center' },
  vialText: { fontFamily: T.bold, fontSize: 17, lineHeight: 21, color: '#D8D3C2', textAlign: 'center' },
  checked: { position: 'absolute', top: 10, right: 10, width: 30, height: 30, borderRadius: 15, backgroundColor: T.moon, alignItems: 'center', justifyContent: 'center' },
});
