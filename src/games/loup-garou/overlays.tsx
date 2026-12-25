import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { Tap } from '@/core/ui/Tap';
import { Txt } from '@/core/ui/Txt';
import { HowlingWolf, Scales } from './art';
import { CardBack, RoleCard } from './cards';
import { ROLES } from './content/roles';
import { ROLE_IDS } from './logic/roles';
import { Valley } from './scene';
import { S } from './strings';
import { T } from './theme';
import { Arch, Ribbon, Tale, Title } from './ui';

const ART = [
  <View key="a" style={{ flexDirection: 'row' }}><View style={{ transform: [{ rotate: '-8deg' }] }}><CardBack width={42} /></View><View style={{ marginLeft: -16, transform: [{ rotate: '8deg' }] }}><RoleCard role="loup" width={42} /></View></View>,
  <Svg key="b" width={74} height={66} viewBox="0 0 100 90"><Path d="M50 4a30 30 0 1 0 30 38a34 34 0 0 1-30-38Z" fill={T.moon} /><G stroke={T.moon} strokeWidth={5} fill="none" strokeLinecap="round"><Path d="M4 76q12 10 24 0M40 76q12 10 24 0M76 76q12 10 20 0" /></G></Svg>,
  <Svg key="c" width={74} height={66} viewBox="0 0 100 90"><Circle cx={50} cy={34} r={18} fill="#FFE7A8" /><Path d="M50 4V10M20 34H26M74 34H80M28 12L33 17M72 12L67 17" stroke="#FFE7A8" strokeWidth={5} strokeLinecap="round" /><Path d="M14 58H48V78H30L20 88V78H14ZM54 54H88V74H82V84L72 74H54Z" fill={T.ember} /><Rect x={22} y={65} width={18} height={4} fill={T.ink} /><Rect x={62} y={62} width={18} height={4} fill={T.ink} /></Svg>,
  <Scales key="d" width={78} tilt={0} />,
];

export function Rules({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<'jeu' | 'cartes'>('jeu');
  return (
    <View style={styles.sheet}>
      <Valley light={0} night={4} dim={0.72} still />
      <View style={{ height: insets.top + 14 }} />
      <Title>{S.rulesTitle}</Title>
      <View style={styles.tabs}>
        {(['jeu', 'cartes'] as const).map((t) => (
          <Tap key={t} onPress={() => setTab(t)} role="tab" selected={tab === t} label={t === 'jeu' ? S.tabSteps : S.tabRoles} style={[styles.tab, tab === t && styles.tabOn]} testID={`rules-${t}`}>
            <Txt style={[styles.tabText, { color: tab === t ? T.ink : T.moon }]}>{t === 'jeu' ? S.tabSteps : S.tabRoles}</Txt>
          </Tap>
        ))}
      </View>
      <ScrollView key={tab} contentContainerStyle={styles.list}>
        {tab === 'jeu' ? S.rulesSteps.map((step, i) => (
          <Animated.View key={step.title} entering={FadeInDown.delay(i * 80).duration(260)} style={styles.step}>
            <View style={{ width: 80, alignItems: 'center' }}>{ART[i]}</View>
            <View style={{ flex: 1 }}>
              <Txt style={styles.stepTitle}>{step.title}</Txt>
              <Tale style={styles.stepText}>{step.text}</Tale>
            </View>
          </Animated.View>
        )) : ROLE_IDS.map((r, i) => (
          <Animated.View key={r} entering={FadeInDown.delay(i * 50).duration(240)} style={styles.step}>
            <RoleCard role={r} width={62} />
            <View style={{ flex: 1 }}>
              <Txt style={styles.stepTitle}>{ROLES[r].name}</Txt>
              <Txt style={{ fontFamily: T.heavy, fontSize: 15, color: ROLES[r].camp === 'loups' ? '#FF9C9C' : '#A9D89A' }}>{S.camps[ROLES[r].camp]}</Txt>
              <Tale style={styles.stepText}>{ROLES[r].short}</Tale>
            </View>
          </Animated.View>
        ))}
      </ScrollView>
      <View style={{ paddingHorizontal: 18, paddingBottom: insets.bottom + 14 }}><Ribbon label={S.gotIt} icon="check" onPress={onClose} testID="rules-close" /></View>
    </View>
  );
}

export function QuitDialog({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  return (
    <View style={styles.veil}>
      <Arch style={{ width: '100%', maxWidth: 420 }}>
        <HowlingWolf width={150} color="#33447F" />
        <Title style={{ fontSize: 36 }}>{S.quitTitle}</Title>
        <Tale>{S.quitText}</Tale>
        <View style={{ alignSelf: 'stretch', gap: 9 }}>
          <Ribbon label={S.quitNo} onPress={onStay} testID="quit-no" />
          <Ribbon label={S.quitYes} tone="nuit" onPress={onLeave} testID="quit-yes" />
        </View>
      </Arch>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, zIndex: 0, backgroundColor: T.deep },
  tabs: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingVertical: 8 },
  tab: { minHeight: 48, minWidth: 130, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: T.gold, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: 'rgba(20,28,64,0.9)' },
  tabOn: { backgroundColor: T.ember },
  tabText: { fontFamily: T.title, fontSize: 24 },
  list: { paddingHorizontal: 20, paddingVertical: 8, gap: 14, width: '100%', maxWidth: 560, alignSelf: 'center' },
  step: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(201,162,90,0.35)' },
  stepTitle: { fontFamily: T.title, fontSize: 26, lineHeight: 30, color: T.moon },
  stepText: { textAlign: 'left', fontSize: 18, lineHeight: 22 },
  veil: { flex: 1, zIndex: 0, backgroundColor: 'rgba(6,9,24,0.82)', alignItems: 'center', justifyContent: 'center', padding: 22 },
});
