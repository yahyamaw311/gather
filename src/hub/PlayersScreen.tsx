import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { audio } from '@/core/audio/engine';
import { haptic } from '@/core/haptics';
import { Avatar } from '@/core/players/Avatar';
import { cleanName, isNameTaken, nextLook, usePlayers } from '@/core/players/store';
import { AVATAR_IDS, GROUP_MAX, NAME_MAX, PLAYER_COLORS, type Player } from '@/core/players/types';
import { Enter } from '@/core/ui/Enter';
import { Icon } from '@/core/ui/icons';
import { Tap } from '@/core/ui/Tap';
import { TapSoundContext } from '@/core/ui/sound-context';
import { Txt } from '@/core/ui/Txt';
import { common } from '@/i18n/common';
import { hubSounds } from './sounds';
import { H } from './theme';

const s = common.players;
const play = (name = 'tap') => audio.play(hubSounds[name as keyof typeof hubSounds] ?? hubSounds.tap);

export function PlayersScreen() {
  const insets = useSafeAreaInsets();
  const { players, add, update, remove, move } = usePlayers();
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const look = nextLook(players);

  const submit = () => {
    if (!cleanName(name)) return;
    if (players.length >= GROUP_MAX) return fail(s.full);
    if (isNameTaken(players, name)) return fail(s.duplicate);
    add(name);
    setName('');
    setError(null);
    play('good');
    haptic('success');
  };
  const fail = (message: string) => {
    setError(message);
    play('error');
    haptic('warning');
  };

  return (
    <TapSoundContext.Provider value={play}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
        <View style={[styles.header, { paddingTop: (Platform.OS === 'ios' ? 14 : insets.top) + 8 }]}>
          <View>
            <Txt style={styles.title} accessibilityRole="header">{s.title}</Txt>
            <Txt style={styles.count}>{s.count(players.length, GROUP_MAX)}</Txt>
          </View>
          <Tap onPress={() => router.back()} style={styles.done} testID="players-done">
            <Txt style={styles.doneText}>{s.done}</Txt>
          </Tap>
        </View>

        <View style={styles.adder}>
          <Avatar avatar={look.avatar} color={look.color} size={50} />
          <TextInput
            value={name}
            onChangeText={(t) => {
              setName(t);
              setError(null);
            }}
            onSubmitEditing={submit}
            submitBehavior="submit"
            placeholder={s.placeholder}
            placeholderTextColor={H.muted}
            maxLength={NAME_MAX}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="done"
            accessibilityLabel={s.placeholder}
            maxFontSizeMultiplier={1.25}
            style={styles.input}
            testID="player-name"
          />
          <Tap onPress={submit} sound={null} label={s.add} style={styles.add} testID="player-add">
            <Icon name="plus" size={26} color={H.paper} weight={3} />
          </Tap>
        </View>
        {error ? <Txt style={styles.error} accessibilityLiveRegion="polite">{error}</Txt> : null}

        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 30, gap: 10 }} keyboardShouldPersistTaps="handled">
          {players.length === 0 ? <EmptyTable /> : <Txt style={styles.hint}>{s.hint}</Txt>}
          {players.map((p, i) => (
            <Enter key={p.id} entering={FadeInDown.duration(260)} layout={LinearTransition.duration(220)} style={[styles.row, { borderLeftColor: p.color }]}>
              <View style={styles.rowMain}>
                <Txt style={styles.seatNo}>{i + 1}</Txt>
                <Avatar avatar={p.avatar} color={p.color} size={48} />
                <Txt style={styles.name} numberOfLines={1}>{p.name}</Txt>
                <Tap onPress={() => move(p.id, -1)} disabled={i === 0} label={`${s.up} ${p.name}`} style={[styles.small, i === 0 && styles.dim]}>
                  <Icon name="up" size={20} color={H.ink} />
                </Tap>
                <Tap onPress={() => move(p.id, 1)} disabled={i === players.length - 1} label={`${s.down} ${p.name}`} style={[styles.small, i === players.length - 1 && styles.dim]}>
                  <Icon name="down" size={20} color={H.ink} />
                </Tap>
                <Tap onPress={() => setEditing(editing === p.id ? null : p.id)} label={s.edit(p.name)} style={styles.small}>
                  <Icon name={editing === p.id ? 'check' : 'pencil'} size={20} color={H.ink} />
                </Tap>
              </View>
              {editing === p.id ? <Editor player={p} others={players} onUpdate={update} onRemove={(id) => { remove(id); setEditing(null); }} /> : null}
            </Enter>
          ))}
        </ScrollView>
      </KeyboardAvoidingView>
    </TapSoundContext.Provider>
  );
}

interface EditorProps {
  player: Player;
  others: readonly Player[];
  onUpdate: (id: string, patch: Partial<Player>) => void;
  onRemove: (id: string) => void;
}

function Editor({ player, others, onUpdate, onRemove }: EditorProps) {
  const [draft, setDraft] = useState(player.name);
  const save = () => {
    const next = cleanName(draft);
    if (next && !isNameTaken(others, next, player.id)) onUpdate(player.id, { name: next });
    else setDraft(player.name);
  };
  return (
    <View style={styles.editor}>
      <TextInput value={draft} onChangeText={setDraft} onBlur={save} onSubmitEditing={save} maxLength={NAME_MAX} style={styles.editInput} accessibilityLabel={s.placeholder} maxFontSizeMultiplier={1.25} />
      <View style={styles.wrap}>
        {AVATAR_IDS.map((a) => (
          <Tap key={a} onPress={() => onUpdate(player.id, { avatar: a })} label={`${s.avatar} ${a}`} selected={player.avatar === a} style={[styles.pick, player.avatar === a && styles.pickOn]}>
            <Avatar avatar={a} color={player.color} size={44} />
          </Tap>
        ))}
      </View>
      <View style={styles.wrap}>
        {PLAYER_COLORS.map((c, i) => (
          <Tap key={c} onPress={() => onUpdate(player.id, { color: c })} label={`${s.color} ${i + 1}`} selected={player.color === c} style={[styles.pick, player.color === c && styles.pickOn]}>
            <View style={[styles.swatch, { backgroundColor: c }]} />
          </Tap>
        ))}
      </View>
      <Tap onPress={() => onRemove(player.id)} style={styles.remove}>
        <Icon name="trash" size={20} color={H.tomatoDeep} />
        <Txt style={styles.removeText}>{s.remove}</Txt>
      </Tap>
    </View>
  );
}

function EmptyTable() {
  return (
    <View style={styles.empty}>
      <Svg width={220} height={150} viewBox="0 0 220 150">
        <Ellipse cx={110} cy={132} rx={86} ry={10} fill={H.line} />
        <Path d="M104 84h12v46h-12Z" fill={H.greenDeep} />
        <Ellipse cx={110} cy={82} rx={84} ry={24} fill={H.greenSoft} />
        <Ellipse cx={110} cy={76} rx={84} ry={24} fill={H.green} />
        {[[30, 44, H.tomato], [74, 26, H.mustard], [146, 26, H.sky], [190, 44, H.tomato]].map(([x, y, c]) => (
          <Circle key={String(x)} cx={Number(x)} cy={Number(y)} r={17} fill="none" stroke={String(c)} strokeWidth={4} strokeDasharray="7 7" />
        ))}
        <Path d="M99 66h22v22H99Z" fill={H.paper} transform="rotate(-10 110 77)" />
      </Svg>
      <Txt style={styles.emptyText}>{s.empty}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: H.cream },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingBottom: 16, backgroundColor: H.green },
  title: { fontFamily: H.title, fontSize: 30, color: H.paper },
  count: { fontFamily: H.body, fontSize: 15, color: '#CFE3DB' },
  done: { backgroundColor: H.mustard, paddingHorizontal: 20, minHeight: 50, borderRadius: 16, justifyContent: 'center' },
  doneText: { fontFamily: H.bold, fontSize: 16, color: H.ink },
  adder: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, paddingBottom: 6 },
  input: { flex: 1, minWidth: 0, height: 56, borderRadius: 18, borderWidth: 2, borderColor: H.line, backgroundColor: H.paper, paddingHorizontal: 16, fontFamily: H.bold, fontSize: 19, color: H.ink },
  add: { width: 56, height: 56, borderRadius: 18, backgroundColor: H.tomato, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 5, borderBottomColor: H.tomatoDeep },
  error: { fontFamily: H.bold, fontSize: 15, color: H.tomatoDeep, paddingHorizontal: 20 },
  hint: { fontFamily: H.body, fontSize: 15, color: H.muted },
  row: { backgroundColor: H.paper, borderRadius: 18, borderLeftWidth: 8, padding: 8, boxShadow: '0px 2px 5px rgba(22,48,44,0.14)' },
  rowMain: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  seatNo: { fontFamily: H.heading, fontSize: 15, color: H.muted, width: 20, textAlign: 'center' },
  name: { flex: 1, fontFamily: H.bold, fontSize: 19, color: H.ink },
  small: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 14, marginLeft: -6 },
  dim: { opacity: 0.22 },
  editor: { paddingTop: 12, gap: 12, paddingHorizontal: 4, paddingBottom: 4 },
  editInput: { height: 50, borderRadius: 14, borderWidth: 2, borderColor: H.line, backgroundColor: '#fff', paddingHorizontal: 14, fontFamily: H.bold, fontSize: 18, color: H.ink },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pick: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'transparent' },
  pickOn: { borderColor: H.green },
  swatch: { width: 38, height: 38, borderRadius: 19 },
  remove: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48 },
  removeText: { fontFamily: H.bold, fontSize: 16, color: H.tomatoDeep },
  empty: { alignItems: 'center', gap: 12, paddingTop: 20 },
  emptyText: { fontFamily: H.body, fontSize: 17, color: H.muted, textAlign: 'center', maxWidth: 300 },
});
