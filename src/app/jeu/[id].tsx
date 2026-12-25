import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { createElement, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { useLaunch } from '@/core/shell/launch';
import { Tap } from '@/core/ui/Tap';
import { Txt } from '@/core/ui/Txt';
import { findGame } from '@/games/registry';
import { H } from '@/hub/theme';
import { common } from '@/i18n/common';

export default function GameRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { arrived } = useLaunch();
  const game = findGame(id);

  useEffect(() => {
    const timer = setTimeout(arrived, 60);
    return () => clearTimeout(timer);
  }, [arrived]);

  if (!game) {
    return (
      <View style={styles.missing}>
        <Txt style={styles.text}>{common.notFound}</Txt>
        <Tap onPress={() => router.replace('/')} sound={null} style={styles.button}>
          <Txt style={styles.buttonText}>{common.backToHub}</Txt>
        </Tap>
      </View>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: game.manifest.background }}>
      <StatusBar style={game.manifest.darkStatusBar ? 'dark' : 'light'} />
      {createElement(game.load())}
    </View>
  );
}

const styles = StyleSheet.create({
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, backgroundColor: H.cream },
  text: { fontFamily: H.heading, fontSize: 20, color: H.ink },
  button: { backgroundColor: H.tomato, borderRadius: 16, paddingHorizontal: 22, paddingVertical: 15 },
  buttonText: { fontFamily: H.bold, fontSize: 17, color: H.paper },
});
