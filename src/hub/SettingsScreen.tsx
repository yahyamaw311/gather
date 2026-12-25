import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ImageSlot } from '@/assets/images';
import { ART_STYLES, type ArtStyle } from '@/assets/images-par-style';
import { audio } from '@/core/audio/engine';
import { listFrenchVoices, narrate, stopNarration, type FrenchVoice } from '@/core/audio/narrator';
import { haptic } from '@/core/haptics';
import { useSettings, type Settings } from '@/core/settings/store';
import { ArtSlot } from '@/core/ui/ArtSlot';
import { Icon, type IconName } from '@/core/ui/icons';
import { useReduced, useToggle } from '@/core/ui/motion';
import { Tap } from '@/core/ui/Tap';
import { TapSoundContext } from '@/core/ui/sound-context';
import { Txt } from '@/core/ui/Txt';
import { common } from '@/i18n/common';
import { hubSounds } from './sounds';
import { H } from './theme';

const s = common.settings;
const play = (name = 'tap') => audio.play(hubSounds[name as keyof typeof hubSounds] ?? hubSounds.tap);

export function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const settings = useSettings();
  const reduced = useReduced();
  const [voices, setVoices] = useState<FrenchVoice[] | null>(null);
  useEffect(() => {
    listFrenchVoices().then(setVoices);
    return stopNarration;
  }, []);

  const flip = (key: keyof Settings, value: boolean) => {
    settings.set({ [key]: value });
    if (key === 'haptics' && value) haptic('success');
    if (key === 'narrator' && !value) stopNarration();
  };

  return (
    <TapSoundContext.Provider value={play}>
      <View style={styles.screen}>
        <View style={[styles.header, { paddingTop: (Platform.OS === 'ios' ? 14 : insets.top) + 8 }]}>
          <Txt style={styles.title} accessibilityRole="header">{s.title}</Txt>
          <Tap onPress={() => router.back()} label={common.close} style={styles.close} testID="settings-close">
            <Icon name="close" size={24} color={H.ink} weight={2.8} />
          </Tap>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 30, gap: 10 }}>
          <View style={styles.art} accessibilityRole="radiogroup" accessibilityLabel={s.art}>
            <View>
              <Txt style={styles.rowTitle} accessibilityRole="header">{s.art}</Txt>
              <Txt style={styles.rowSub}>{s.artSub}</Txt>
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {ART_STYLES.map((id) => <ArtChoice key={id} id={id} on={settings.artStyle === id} onPress={() => settings.set({ artStyle: id })} />)}
            </View>
          </View>
          <Row icon="music" title={s.music} sub={s.musicSub} on={settings.music} onFlip={(v) => flip('music', v)} />
          <Row icon="bell" title={s.effects} sub={s.effectsSub} on={settings.effects} onFlip={(v) => flip('effects', v)} />
          <Row icon="vibrate" title={s.haptics} sub={s.hapticsSub} on={settings.haptics} onFlip={(v) => flip('haptics', v)} />
          <Row icon="voice" title={s.narrator} sub={s.narratorSub} on={settings.narrator} onFlip={(v) => flip('narrator', v)} />
          {settings.narrator && voices ? (
            <View style={styles.voices}>
              <View style={styles.voiceHead}>
                <Txt style={styles.voiceTitle}>{s.voice}</Txt>
                <Tap onPress={() => void narrate(s.voiceSample, { force: true })} sound={null} style={styles.listen}>
                  <Icon name="play" size={18} color={H.paper} fill={H.paper} />
                  <Txt style={styles.listenText}>{s.voiceTest}</Txt>
                </Tap>
              </View>
              {voices.length === 0 ? (
                <Txt style={styles.voiceNone}>{s.voiceNone}</Txt>
              ) : (
                <View style={styles.voiceList}>
                  <VoiceChip label={s.voiceAuto} on={settings.voiceId === null} onPress={() => settings.set({ voiceId: null })} />
                  {voices.slice(0, 8).map((v) => (
                    <VoiceChip key={v.id} label={`${v.label} (${v.language})`} on={settings.voiceId === v.id} onPress={() => settings.set({ voiceId: v.id })} />
                  ))}
                </View>
              )}
            </View>
          ) : null}
          <Row icon="motion" title={s.motion} sub={s.motionSub} on={reduced} onFlip={(v) => flip('reducedMotion', v)} />
          <Txt style={styles.about}>{s.about}</Txt>
        </ScrollView>
      </View>
    </TapSoundContext.Provider>
  );
}

function Row({ icon, title, sub, on, onFlip }: { icon: IconName; title: string; sub: string; on: boolean; onFlip: (v: boolean) => void }) {
  const t = useToggle(on, 200);
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(t.value, [0, 1], ['#C9BFA6', H.greenSoft]) }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: t.value * 26 }] }));
  return (
    <Tap onPress={() => onFlip(!on)} role="switch" checked={on} label={title} hint={sub} hapticKind="select" scaleTo={0.985} style={styles.row}>
      <View style={styles.rowIcon}><Icon name={icon} size={24} color={H.green} /></View>
      <View style={{ flex: 1 }}>
        <Txt style={styles.rowTitle}>{title}</Txt>
        <Txt style={styles.rowSub}>{sub}</Txt>
      </View>
      <Animated.View style={[styles.track, track]}><Animated.View style={[styles.knob, knob]} /></Animated.View>
    </Tap>
  );
}

const FAN: { slot: ImageSlot; turn: string; x: number; y: number }[] = [
  { slot: 'card.imposteur', turn: '-13deg', x: -34, y: 9 },
  { slot: 'card.jamais', turn: '12deg', x: 34, y: 9 },
  { slot: 'card.loup-garou', turn: '-1deg', x: 0, y: 0 },
];

/** Un style d'images : trois cartes de jeu en éventail, dans ce style. */
function ArtChoice({ id, on, onPress }: { id: ArtStyle; on: boolean; onPress: () => void }) {
  const { name, hint } = s.artStyles[id];
  return (
    <Tap onPress={onPress} role="radio" checked={on} label={name} hint={hint} hapticKind="select" scaleTo={0.97} style={[styles.choice, on && styles.choiceOn]} testID={`art-${id}`}>
      <View style={styles.fan}>
        {FAN.map(({ slot, turn, x, y }) => (
          <View key={slot} style={[styles.fanCard, { transform: [{ translateX: x }, { translateY: y }, { rotate: turn }] }]}>
            <ArtSlot slot={slot} artStyle={id} style={StyleSheet.absoluteFill}>{null}</ArtSlot>
          </View>
        ))}
      </View>
      <View style={styles.choiceName}>
        <View style={[styles.dot, on && styles.dotOn]}>{on ? <Icon name="check" size={14} color={H.paper} weight={3.6} /> : null}</View>
        <Txt style={[styles.choiceText, on && { color: H.paper }]} numberOfLines={1}>{name}</Txt>
      </View>
      <Txt style={[styles.choiceHint, on && { color: H.cream }]}>{hint}</Txt>
    </Tap>
  );
}

function VoiceChip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Tap onPress={onPress} selected={on} label={label} hapticKind="select" style={[styles.chip, on && styles.chipOn]}>
      <Txt style={[styles.chipText, on && { color: H.paper }]} numberOfLines={1}>{label}</Txt>
    </Tap>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: H.cream },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingBottom: 16, backgroundColor: H.green },
  title: { fontFamily: H.title, fontSize: 30, color: H.paper },
  close: { width: 50, height: 50, borderRadius: 16, backgroundColor: H.mustard, alignItems: 'center', justifyContent: 'center' },
  art: { backgroundColor: H.paper, borderRadius: 18, padding: 12, gap: 12, marginBottom: 6, boxShadow: '0px 2px 5px rgba(22,48,44,0.14)' },
  choice: { flex: 1, borderRadius: 16, paddingHorizontal: 10, paddingTop: 14, paddingBottom: 12, backgroundColor: '#E3EFE6', borderWidth: 3, borderColor: 'transparent' },
  choiceOn: { backgroundColor: H.green, borderColor: H.mustard },
  fan: { height: 122, alignItems: 'center', marginBottom: 8 },
  fanCard: { position: 'absolute', top: 0, width: 74, height: 105, borderRadius: 9, overflow: 'hidden', borderWidth: 2, borderColor: H.paper, backgroundColor: H.greenDeep },
  choiceName: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  choiceText: { flexShrink: 1, fontFamily: H.bold, fontSize: 17, color: H.ink },
  choiceHint: { fontFamily: H.body, fontSize: 14, lineHeight: 18, color: H.muted, marginTop: 3 },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: H.muted, alignItems: 'center', justifyContent: 'center' },
  dotOn: { backgroundColor: H.tomatoDeep, borderColor: H.paper },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: H.paper, borderRadius: 18, padding: 12, minHeight: 68, boxShadow: '0px 2px 5px rgba(22,48,44,0.14)' },
  rowIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#E3EFE6', alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontFamily: H.bold, fontSize: 17.5, color: H.ink },
  rowSub: { fontFamily: H.body, fontSize: 14.5, color: H.muted },
  track: { width: 58, height: 32, borderRadius: 16, padding: 3 },
  knob: { width: 26, height: 26, borderRadius: 13, backgroundColor: H.paper },
  voices: { backgroundColor: '#E3EFE6', borderRadius: 18, padding: 14, gap: 10 },
  voiceHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  voiceTitle: { fontFamily: H.bold, fontSize: 16, color: H.ink },
  voiceNone: { fontFamily: H.body, fontSize: 15, color: H.ink },
  listen: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: H.green, borderRadius: 14, paddingHorizontal: 16, minHeight: 48 },
  listenText: { fontFamily: H.bold, fontSize: 15.5, color: H.paper },
  voiceList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 48, paddingHorizontal: 14, borderRadius: 14, backgroundColor: H.paper, justifyContent: 'center', maxWidth: '100%' },
  chipOn: { backgroundColor: H.green },
  chipText: { fontFamily: H.bold, fontSize: 14.5, color: H.ink },
  about: { fontFamily: H.body, fontSize: 15, lineHeight: 21, color: H.muted, textAlign: 'center', paddingHorizontal: 12, paddingTop: 10 },
});
