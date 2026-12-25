import { ScrollView, StyleSheet, View } from 'react-native';
import { FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { Enter } from '@/core/ui/Enter';
import { Txt } from '@/core/ui/Txt';
import { MaskMan } from './art';
import { S } from './strings';
import { T } from './theme';
import { Body, CutPlate, Head, NeonButton } from './ui';

const ART = [
  <G key="0"><Rect x={14} y={14} width={72} height={52} fill="#12040A" stroke={T.neon} strokeWidth={4} /><Path d="M28 40H72M28 50H56" stroke={T.white} strokeWidth={6} /><Circle cx={74} cy={64} r={17} fill={T.neon} /><Path d="M69 58q5-6 10 0t-5 9v3M74 75v.5" stroke={T.black} strokeWidth={4} fill="none" strokeLinecap="round" /></G>,
  <G key="1"><Path d="M12 20H88V58H50L34 74V58H12Z" fill={T.white} /><Path d="M26 39H60" stroke={T.neon} strokeWidth={9} strokeLinecap="round" /></G>,
  <G key="2"><Circle cx={50} cy={42} r={30} fill="none" stroke={T.neon} strokeWidth={5} /><Path d="M50 2V24M50 60V82M10 42H32M68 42H90" stroke={T.neon} strokeWidth={5} /><Circle cx={50} cy={36} r={9} fill={T.white} /><Path d="M34 62C34 48 66 48 66 62Z" fill={T.white} /></G>,
  <G key="3"><Path d="M18 24C18 2 82 2 82 24C82 58 62 80 50 80C38 80 18 58 18 24Z" fill={T.white} transform="rotate(-16 50 40)" /><Path d="M34 36q7-7 13 0M56 32q7-7 13 0" stroke={T.black} strokeWidth={5} fill="none" strokeLinecap="round" /><Path d="M42 58q10 9 20-2" stroke={T.neon} strokeWidth={6} fill="none" strokeLinecap="round" /></G>,
];

export function Rules({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.sheet, { paddingTop: insets.top + 18, paddingBottom: insets.bottom + 14 }]}>
      <Head style={{ paddingHorizontal: 20 }}>{S.rulesTitle.toUpperCase()}</Head>
      <ScrollView contentContainerStyle={styles.list}>
        {S.rulesSteps.map((step, i) => (
          <Enter key={step.title} entering={FadeInRight.delay(i * 90).duration(260)}>
            <CutPlate fill="#1D070D" stroke={T.bloodSoft} style={styles.step}>
              <Svg width={82} height={72} viewBox="0 0 100 88">{ART[i]}</Svg>
              <View style={{ flex: 1 }}>
                <Txt style={styles.stepTitle}>{`${i + 1}. ${step.title}`}</Txt>
                <Body style={{ fontSize: 17, lineHeight: 23 }}>{step.text}</Body>
              </View>
            </CutPlate>
          </Enter>
        ))}
      </ScrollView>
      <View style={{ paddingHorizontal: 20 }}><NeonButton label={S.gotIt} onPress={onClose} icon="check" testID="rules-close" /></View>
    </View>
  );
}

export function QuitDialog({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  return (
    <View style={styles.veil}>
      <CutPlate fill={T.night} stroke={T.neon} cut={22} strokeWidth={3} style={styles.dialog}>
        <MaskMan size={110} />
        <Head style={{ fontSize: 32, lineHeight: 36, textAlign: 'center' }}>{S.quitTitle}</Head>
        <Body center>{S.quitText}</Body>
        <View style={{ alignSelf: 'stretch', gap: 10 }}>
          <NeonButton label={S.quitNo} onPress={onStay} testID="quit-no" />
          <NeonButton label={S.quitYes} onPress={onLeave} tone="dark" testID="quit-yes" />
        </View>
      </CutPlate>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, zIndex: 0, backgroundColor: 'rgba(8,2,4,0.97)' },
  list: { padding: 20, gap: 14 },
  step: { flexDirection: 'row', gap: 14, alignItems: 'center', padding: 16 },
  stepTitle: { fontFamily: T.title, fontSize: 25, color: T.white, letterSpacing: 0.5 },
  veil: { flex: 1, zIndex: 0, backgroundColor: 'rgba(8,2,4,0.86)', alignItems: 'center', justifyContent: 'center', padding: 22 },
  dialog: { width: '100%', maxWidth: 420, alignItems: 'center', padding: 24, gap: 12 },
});
