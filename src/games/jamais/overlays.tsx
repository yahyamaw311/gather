import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Icon } from '@/core/ui/icons';
import { Coconut, Pebble, Toucan } from './art';
import { S } from './strings';
import { T } from './theme';
import { H, P, Page, Rock, Stone } from './ui';

const spot = (key: string, color: string, edge: string, child: ReactNode) => <View key={key} style={{ width: 70, height: 66, alignItems: 'center', justifyContent: 'center' }}><Pebble width={70} height={62} color={color} edge={edge} /><View>{child}</View></View>;
const ART: ReactNode[] = [
  <Toucan key="a" size={70} />,
  spot('b', '#C41F4F', '#860F33', <Icon name="check" size={36} color="#fff" weight={5} />),
  spot('c', T.mango, '#C97A0C', <Svg width={52} height={34} viewBox="0 0 52 34"><Path d="M4 17H48M13 7L3 17L13 27M39 7L49 17L39 27" stroke={T.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>),
  <View key="d" style={{ width: 70, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}><Coconut size={34} /><Coconut size={34} /><Coconut size={34} full={false} /></View>,
];

export function Rules({ onClose }: { onClose: () => void }) {
  return (
    <Page title={S.rulesTitle} onQuit={onClose} center foot={<Rock label={S.gotIt} icon="check" onPress={onClose} testID="rules-close" />}>
      {S.rulesSteps.map((r, i) => (
        <Animated.View key={r.title} entering={FadeInDown.delay(i * 80).duration(240)}>
          <Stone style={{ flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 16, paddingVertical: 12 }}>
            {ART[i]}
            <View style={{ flex: 1 }}><H size={21} color="#C41F4F" style={{ textAlign: 'left' }}>{r.title}</H><P style={{ fontSize: 16.5, lineHeight: 21 }}>{r.text}</P></View>
          </Stone>
        </Animated.View>
      ))}
    </Page>
  );
}

export function QuitDialog({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  return (
    <View style={styles.veil}>
      <Animated.View entering={ZoomIn.duration(240)} style={{ width: '100%', maxWidth: 390 }}>
        <Stone style={{ gap: 12, padding: 26 }}>
          <View style={{ alignItems: 'center' }}><Toucan size={116} mood="surpris" /></View>
          <H size={29}>{S.quitTitle}</H>
          <P center>{S.quitText}</P>
          <Rock label={S.quitNo} onPress={onStay} testID="quit-no" />
          <Rock small tone="jungle" label={S.quitYes} onPress={onLeave} testID="quit-yes" />
        </Stone>
      </Animated.View>
    </View>
  );
}
const styles = StyleSheet.create({ veil: { flex: 1, zIndex: 0, backgroundColor: 'rgba(4,38,32,0.8)', alignItems: 'center', justifyContent: 'center', padding: 22 } });
