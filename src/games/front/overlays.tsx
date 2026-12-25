import { ScrollView, StyleSheet, View } from 'react-native';
import { ZoomIn } from 'react-native-reanimated';
import { Enter } from '@/core/ui/Enter';

import { useBox } from '@/core/shell/landscape';
import { Bulbs, Gesture, MicroMax } from './art';
import { S } from './strings';
import { T } from './theme';
import { Big, Key, P, Page } from './ui';

const DIRS = [0, 1, -1] as const;

export function Rules({ onClose }: { onClose: () => void }) {
  const box = useBox();
  const wide = box.width > box.height;
  const w = Math.min(box.width - box.left - box.right - 32, 860);
  const cell = wide ? (w - 30) / 4 : w;
  return (
    <Page title={S.rulesTitle} onQuit={onClose} foot={<Key width={Math.min(w, 420)} small={wide} label={S.gotIt} icon="check" onPress={onClose} testID="rules-close" />}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        {S.rulesSteps.map((r, i) => {
          const dir = DIRS[i];
          const art = wide ? Math.min(86, box.height * 0.2) : 84;
          return (
            <Enter key={r.title} entering={ZoomIn.delay(i * 70).duration(220)} style={[styles.card, { width: cell, flexDirection: wide ? 'column' : 'row' }]}>
              {dir === undefined ? <MicroMax size={art * 0.76} /> : <Gesture size={art} dir={dir} />}
              <View style={{ flex: wide ? undefined : 1, gap: 2 }}>
                <P style={{ fontFamily: T.bold, color: T.lime, textAlign: wide ? 'center' : 'left', fontSize: wide ? 16 : 19 }}>{r.title}</P>
                <P style={{ fontSize: wide ? 14.5 : 17, lineHeight: wide ? 18 : 22, textAlign: wide ? 'center' : 'left' }}>{r.text}</P>
              </View>
            </Enter>
          );
        })}
      </View>
    </Page>
  );
}

export function QuitDialog({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  const box = useBox();
  const wide = box.width > box.height;
  const w = Math.min(box.width - box.left - box.right - 40, wide ? 600 : 420);
  const h = wide ? Math.min(box.height - 24, 330) : 440;
  const key = wide ? (w - 80) / 2 : w - 70;
  return (
    <View style={styles.veil}>
      <View style={{ width: w, height: h }}>
        <View style={[StyleSheet.absoluteFill, { margin: 8, borderRadius: 24, backgroundColor: T.deep }]} />
        <Bulbs width={w} height={h} />
        <ScrollView contentContainerStyle={styles.inner} showsVerticalScrollIndicator={false}>
          {wide ? null : <MicroMax size={92} />}
          <Big size={wide ? 30 : 27} style={{ color: T.lime }}>{S.quitTitle}</Big>
          <P center style={{ maxWidth: 420, fontSize: 17, lineHeight: 22 }}>{S.quitText}</P>
          <View style={{ flexDirection: wide ? 'row' : 'column', gap: 10, marginTop: 4 }}>
            <Key width={key} label={S.quitNo} onPress={onStay} testID="quit-no" />
            <Key width={key} tone="pink" label={S.quitYes} onPress={onLeave} testID="quit-yes" />
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: 'rgba(6,11,61,0.75)', borderWidth: 2.5, borderColor: T.cyan, borderRadius: 18, padding: 10, alignItems: 'center', gap: 8 },
  veil: { flex: 1, zIndex: 0, backgroundColor: 'rgba(6,11,61,0.82)', alignItems: 'center', justifyContent: 'center' },
  inner: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 32 },
});
