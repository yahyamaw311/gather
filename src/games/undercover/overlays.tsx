import { StyleSheet, View } from 'react-native';
import { FadeInLeft } from 'react-native-reanimated';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { Enter } from '@/core/ui/Enter';
import { Txt } from '@/core/ui/Txt';
import { useScreen } from '@/core/ui/useScreen';
import { Case } from './art';
import { S } from './strings';
import { T } from './theme';
import { Folder, Head, Label, Typed } from './ui';

const ART = [
  <Svg key="a" width={74} height={64} viewBox="0 0 74 64"><Rect x={3} y={6} width={42} height={26} fill="#FFFDF6" stroke={T.ink} strokeWidth={3} /><Rect x={27} y={32} width={44} height={26} fill="#FFFDF6" stroke={T.stamp} strokeWidth={3} /><Path d="M10 19H36M34 45H63" stroke={T.ink} strokeWidth={5} /></Svg>,
  <Svg key="b" width={74} height={64} viewBox="0 0 74 64"><Rect x={4} y={10} width={66} height={44} fill="#E9D49B" stroke={T.ink} strokeWidth={3} /><Path d="M12 22H48M12 32H60M12 42H40" stroke={T.ink} strokeWidth={4} strokeDasharray="8 4" /></Svg>,
  <Svg key="c" width={74} height={64} viewBox="0 0 74 64"><Rect x={18} y={6} width={38} height={48} fill="#FFFDF6" stroke={T.ink} strokeWidth={3} /><Circle cx={37} cy={24} r={9} fill={T.ink} /><Path d="M24 44Q26 34 37 34T50 44Z" fill={T.ink} /><Path d="M40 2C14 0 8 20 10 34C14 58 32 62 44 60C62 56 66 38 62 22C58 8 46 3 34 6" stroke={T.stamp} strokeWidth={4} fill="none" /></Svg>,
  <Svg key="d" width={74} height={64} viewBox="0 0 74 64"><Path d="M16 4H50L60 16V60H16Z" fill="#FFFDF6" stroke={T.ink} strokeWidth={3} /><Path d="M30 28q0-9 8-9t8 8q0 5-8 9v5M38 48v2" stroke={T.stamp} strokeWidth={5} fill="none" strokeLinecap="round" /></Svg>,
];

export function Rules({ onClose }: { onClose: () => void }) {
  return (
    <Folder tab={S.rulesTitle} onQuit={onClose} foot={<Label label={S.gotIt} icon="check" onPress={onClose} testID="rules-close" />}>
      {S.rulesSteps.map((r, i) => (
        <Enter key={r.title} entering={FadeInLeft.delay(i * 80).duration(240)} style={styles.step}>
          {ART[i]}
          <View style={{ flex: 1 }}>
            <Txt style={styles.stepTitle}>{r.title}</Txt>
            <Typed style={{ fontSize: 17, lineHeight: 22 }}>{r.text}</Typed>
          </View>
        </Enter>
      ))}
      <Typed style={{ fontSize: 16, lineHeight: 21, color: T.stamp }}>{S.scoring}</Typed>
    </Folder>
  );
}

export function QuitDialog({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  const { width } = useScreen();
  return (
    <View style={styles.veil}>
      <View style={styles.box}>
        <Case width={Math.min(170, width * 0.42)} open={false} />
        <Head>{S.quitTitle}</Head>
        <Typed center>{S.quitText}</Typed>
        <View style={{ alignSelf: 'stretch', gap: 9 }}>
          <Label label={S.quitNo} onPress={onStay} testID="quit-no" />
          <Label label={S.quitYes} tone="noir" onPress={onLeave} testID="quit-yes" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: 13, alignItems: 'center' },
  stepTitle: { fontFamily: T.title, fontSize: 21, color: T.ink },
  veil: { flex: 1, zIndex: 0, backgroundColor: 'rgba(20,12,7,0.8)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  box: { width: '100%', maxWidth: 420, backgroundColor: T.paper, borderWidth: 10, borderColor: T.kraft, padding: 20, alignItems: 'center', gap: 12 },
});
