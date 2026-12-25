import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, SlideInUp } from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';

import { useScreen } from '@/core/ui/useScreen';

import { ModeIcon, Pierrot } from './art';
import { Pelmet } from './screens';
import { S } from './strings';
import { T } from './theme';
import { H, P, Page, Plaque, Programme } from './ui';

const ART: ReactNode[] = [
  <ModeIcon key="a" mode="parole" size={66} />,
  <ModeIcon key="b" mode="mot" size={66} />,
  <ModeIcon key="c" mode="mime" size={66} />,
  <Svg key="d" width={66} height={66} viewBox="0 0 66 66"><Rect x={14} y={6} width={36} height={48} rx={4} fill={T.gold} stroke={T.goldDark} strokeWidth={2} transform="rotate(-9 32 30)" /><Rect x={16} y={8} width={36} height={48} rx={4} fill="#fff" stroke={T.goldDark} strokeWidth={2} transform="rotate(6 34 32)" /><Path d="M24 32l8 8 14-16" stroke="#2F6B4F" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>,
];

export function Rules({ onClose }: { onClose: () => void }) {
  return (
    <Page closed title={S.rulesTitle} onQuit={onClose} center foot={<Plaque label={S.gotIt} icon="check" onPress={onClose} testID="rules-close" />}>
      <Programme style={{ gap: 4 }}>
        {S.rulesSteps.map((r, i) => (
          <Animated.View key={r.title} entering={FadeInDown.delay(i * 80).duration(240)} style={[styles.step, i > 0 && { borderTopWidth: 1.4 }]}>
            {ART[i]}
            <View style={{ flex: 1 }}><H size={21} color={T.velvet} style={{ textAlign: 'left' }}>{r.title}</H><P style={{ fontSize: 16.5, lineHeight: 22 }}>{r.text}</P></View>
          </Animated.View>
        ))}
      </Programme>
    </Page>
  );
}

export function QuitDialog({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  const { width } = useScreen();
  const w = Math.min(width - 44, 400);
  return (
    <View style={styles.veil}>
      <Animated.View entering={SlideInUp.duration(300)} style={{ width: w }}>
        <Pelmet width={w} />
        <Programme style={{ alignItems: 'stretch', paddingTop: 14 }}>
          <View style={{ alignItems: 'center' }}><Pierrot size={104} pose="chut" /></View>
          <H size={27}>{S.quitTitle}</H>
          <P center>{S.quitText}</P>
          <Plaque label={S.quitNo} onPress={onStay} testID="quit-no" />
          <Plaque quiet label={S.quitYes} onPress={onLeave} testID="quit-yes" />
        </Programme>
      </Animated.View>
    </View>
  );
}
const styles = StyleSheet.create({
  step: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, borderColor: '#D9C08A' },
  veil: { flex: 1, zIndex: 0, backgroundColor: 'rgba(20,6,10,0.78)', alignItems: 'center', justifyContent: 'center' },
});
