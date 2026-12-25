import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { ZoomIn } from 'react-native-reanimated';
import { Enter } from '@/core/ui/Enter';
import Svg, { Path, Rect } from 'react-native-svg';

import { Buzzer } from './art';
import { S } from './strings';
import { T } from './theme';
import { P, Page, Panel, Pow, Shout } from './ui';

const ART: ReactNode[] = [
  <Svg key="a" width={74} height={74} viewBox="0 0 74 74"><Path d="M6 8H68V48H34L20 66V48H6Z" fill="#fff" stroke={T.ink} strokeWidth={5} strokeLinejoin="round" /><Path d="M18 22H56M18 34H44" stroke={T.ink} strokeWidth={6} strokeLinecap="round" /></Svg>,
  <Svg key="b" width={74} height={74} viewBox="0 0 74 74"><Rect x={9} y={5} width={56} height={64} fill="#fff" stroke={T.ink} strokeWidth={5} /><Rect x={9} y={5} width={56} height={17} fill={T.yellow} stroke={T.ink} strokeWidth={5} /><Path d="M19 32l8 8m0-8l-8 8M19 49l8 8m0-8l-8 8" stroke={T.red} strokeWidth={5} strokeLinecap="round" /><Path d="M36 36H56M36 53H56" stroke={T.ink} strokeWidth={5} strokeLinecap="round" /></Svg>,
  <Buzzer key="c" size={78} mood="crie" />,
  <Svg key="d" width={74} height={74} viewBox="0 0 74 74"><Path d="M6 26H38V10L68 37L38 64V48H6Z" fill={T.cyan} stroke={T.ink} strokeWidth={5} strokeLinejoin="round" /></Svg>,
];
const COLORS = ['#fff', '#BDEBFD', T.yellow, '#FFC4E4'];

export function Rules({ onClose }: { onClose: () => void }) {
  return (
    <Page title={S.rulesTitle} onQuit={onClose} center foot={<Pow label={S.gotIt} icon="check" onPress={onClose} testID="rules-close" />}>
      {S.rulesSteps.map((r, i) => (
        <Enter key={r.title} entering={ZoomIn.delay(i * 80).duration(200)}>
          <Panel color={COLORS[i]} tilt={i % 2 ? 0.7 : -0.7} style={{ flexDirection: 'row', alignItems: 'center', gap: 13, padding: 10 }}>
            {ART[i]}
            <View style={{ flex: 1 }}><Shout size={26} style={{ textAlign: 'left' }}>{r.title}</Shout><P style={{ fontSize: 17, lineHeight: 21 }}>{r.text}</P></View>
          </Panel>
        </Enter>
      ))}
    </Page>
  );
}

export function QuitDialog({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  return (
    <View style={styles.veil}>
      <Panel tilt={-1} style={{ width: '100%', maxWidth: 420, alignItems: 'center', padding: 20 }}>
        <Buzzer size={124} mood="crie" />
        <Shout size={36}>{S.quitTitle}</Shout>
        <P center>{S.quitText}</P>
        <View style={{ alignSelf: 'stretch', gap: 11, marginTop: 4 }}>
          <Pow label={S.quitNo} onPress={onStay} testID="quit-no" />
          <Pow small label={S.quitYes} color="#fff" onPress={onLeave} testID="quit-yes" />
        </View>
      </Panel>
    </View>
  );
}
const styles = StyleSheet.create({ veil: { flex: 1, zIndex: 0, backgroundColor: 'rgba(17,17,17,0.72)', alignItems: 'center', justifyContent: 'center', padding: 22 } });
