import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { Bottle, KindIcon, Table } from './art';
import { S } from './strings';
import { T } from './theme';
import { H, P, Page, Pill, Sheet } from './ui';

const disc = (key: string, color: string, child: ReactNode) => <View key={key} style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>{child}</View>;
const ART: ReactNode[] = [
  <View key="a" style={{ width: 68, height: 68, alignItems: 'center', justifyContent: 'center' }}><View style={StyleSheet.absoluteFill}><Table size={68} /></View><View style={{ transform: [{ rotate: '40deg' }] }}><Bottle length={52} /></View></View>,
  disc('b', '#D81E47', <View style={{ flexDirection: 'row' }}><KindIcon kind="action" size={27} color={T.gold} /><KindIcon kind="verite" size={27} color={T.cream} /></View>),
  disc('c', T.gold, <Svg width={42} height={42} viewBox="0 0 42 42"><Path d="M6 21H32M23 10L34 21L23 32" stroke={T.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>),
  disc('d', T.night, <Svg width={46} height={46} viewBox="0 0 46 46"><Circle cx={23} cy={23} r={19} fill={T.cream} /><Path d="M23 23V8M23 23V13" stroke={T.ink} strokeWidth={4} strokeLinecap="round" /><Circle cx={23} cy={23} r={3.4} fill={T.rose} /></Svg>),
];

export function Rules({ onClose }: { onClose: () => void }) {
  return (
    <Page title={S.rulesTitle} onQuit={onClose} p={0.5} center foot={<Pill label={S.gotIt} icon="check" onPress={onClose} testID="rules-close" />}>
      {S.rulesSteps.map((r, i) => (
        <Animated.View key={r.title} entering={FadeInDown.delay(i * 80).duration(240)}>
          <Sheet style={{ flexDirection: 'row', alignItems: 'center', gap: 13, padding: 12, borderRadius: 46 }}>
            {ART[i]}
            <View style={{ flex: 1 }}><H size={19} color="#B01038" style={{ textAlign: 'left', paddingHorizontal: 0 }}>{r.title}</H><P style={{ fontSize: 15.5, lineHeight: 20 }}>{r.text}</P></View>
          </Sheet>
        </Animated.View>
      ))}
    </Page>
  );
}

export function QuitDialog({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  return (
    <View style={styles.veil}>
      <Animated.View entering={ZoomIn.duration(240)} style={{ width: '100%', maxWidth: 390 }}>
        <Sheet style={{ alignItems: 'stretch', borderRadius: 44, padding: 24 }}>
          <View style={{ alignItems: 'center', transform: [{ rotate: '18deg' }] }}><Bottle length={110} /></View>
          <H size={27}>{S.quitTitle}</H>
          <P center>{S.quitText}</P>
          <Pill label={S.quitNo} onPress={onStay} testID="quit-no" />
          <Pill small tone="nuit" label={S.quitYes} onPress={onLeave} testID="quit-yes" />
        </Sheet>
      </Animated.View>
    </View>
  );
}
const styles = StyleSheet.create({ veil: { flex: 1, zIndex: 0, backgroundColor: 'rgba(30,5,18,0.8)', alignItems: 'center', justifyContent: 'center', padding: 22 } });
