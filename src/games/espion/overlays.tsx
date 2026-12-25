import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { FadeInRight } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { Enter } from '@/core/ui/Enter';
import { Txt } from '@/core/ui/Txt';
import { Plane } from './art';
import { S } from './strings';
import { T } from './theme';
import { Destinations, H1, P, Page, Pass, Sheet } from './ui';

const box = (children: ReactNode) => <View style={{ width: 72, height: 72 }}><Svg width={72} height={72} viewBox="0 0 72 72">{children}</Svg></View>;
const ART = [
  box(<G><Rect x={10} y={8} width={44} height={56} rx={6} fill={T.navy} /><Circle cx={32} cy={32} r={13} fill="none" stroke={T.gold} strokeWidth={3} /><Path d="M19 32H45M32 19V45M20 54H44" stroke={T.gold} strokeWidth={3} /></G>),
  box(<G><Path d="M6 10H48V38H24L14 48V38H6Z" fill={T.coral} /><Path d="M20 20q0-6 7-6t7 6q0 4-7 7M27 31v1" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" /><Path d="M66 34H40V56H52L60 64V56H66Z" fill={T.navy} /></G>),
  box(<G><Rect x={12} y={6} width={40} height={50} fill="#fff" stroke={T.navy} strokeWidth={3} /><Circle cx={32} cy={26} r={10} fill={T.sand} /><Path d="M18 50Q20 38 32 38T46 50Z" fill={T.navy} /><Circle cx={50} cy={50} r={16} fill="none" stroke={T.coral} strokeWidth={4} /><Path d="M42 50H58" stroke={T.coral} strokeWidth={5} /></G>),
  box(<G><Path d="M36 6Q56 6 56 26Q56 42 36 66Q16 42 16 26Q16 6 36 6Z" fill={T.coral} stroke={T.navy} strokeWidth={3} /><Circle cx={36} cy={26} r={11} fill="#fff" /><Path d="M32 23q0-4 4-4t4 4q0 3-4 4M36 32v1" stroke={T.navy} strokeWidth={3} fill="none" strokeLinecap="round" /></G>),
];

export function Rules({ onClose }: { onClose: () => void }) {
  return (
    <Page title={S.rulesTitle} onQuit={onClose} center foot={<Pass label={S.gotIt} icon="check" onPress={onClose} testID="rules-close" />}>
      {S.rulesSteps.map((r, i) => (
        <Enter key={r.title} entering={FadeInRight.delay(i * 80).duration(240)}>
          <Sheet style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10 }}>
            {ART[i]}
            <View style={{ flex: 1 }}><Txt style={styles.step}>{r.title}</Txt><P style={{ fontSize: 17, lineHeight: 21 }}>{r.text}</P></View>
          </Sheet>
        </Enter>
      ))}
      <P center style={{ fontSize: 16, lineHeight: 20 }}>{S.scoring}</P>
    </Page>
  );
}

export function PlacesOverlay({ board, onClose }: { board: readonly string[]; onClose: () => void }) {
  return (
    <Page title={S.places} sub={S.placesHelp} onQuit={onClose} foot={<Pass label={S.close} icon="close" onPress={onClose} testID="places-close" />}>
      <Destinations board={board} />
    </Page>
  );
}

export function QuitDialog({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  return (
    <View style={styles.veil}>
      <Sheet style={{ width: '100%', maxWidth: 420, alignItems: 'center', padding: 22 }}>
        <Plane size={92} color={T.coral} />
        <H1 style={{ fontSize: 28 }}>{S.quitTitle}</H1>
        <P center>{S.quitText}</P>
        <View style={{ alignSelf: 'stretch', gap: 9, marginTop: 6 }}>
          <Pass label={S.quitNo} icon="play" onPress={onStay} testID="quit-no" />
          <Pass small label={S.quitYes} icon="down" tone="marine" onPress={onLeave} testID="quit-yes" />
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  step: { fontFamily: T.title, fontSize: 21, color: T.navy, paddingTop: 3 },
  veil: { flex: 1, zIndex: 0, backgroundColor: 'rgba(13,35,56,0.75)', alignItems: 'center', justifyContent: 'center', padding: 20 },
});
