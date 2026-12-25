import { memo, useCallback, useRef } from 'react';
import { StyleSheet, View, type ViewInstance } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { ArtSlot } from '@/core/ui/ArtSlot';
import { Icon } from '@/core/ui/icons';
import { useLoop, useToggle } from '@/core/ui/motion';
import { Tap } from '@/core/ui/Tap';
import { Txt } from '@/core/ui/Txt';
import type { GameModule } from '@/games/types';
import { IMAGES, type ImageSlot } from '@/assets/images';
import { common } from '@/i18n/common';
import type { Rect } from '@/core/shell/launch';
import { H } from './theme';

export const CARD_RATIO = 1.42;

interface GameCardProps {
  game: GameModule;
  width: number;
  index: number;
  favorite: boolean;
  highlighted: boolean;
  onOpen: (id: string, rect: Rect | null) => void;
  onFavorite: (id: string) => void;
}

export const GameCard = memo(function GameCard({ game, width, index, favorite, highlighted, onOpen, onFavorite }: GameCardProps) {
  const { manifest, Card } = game;
  const height = Math.round(width * CARD_RATIO);
  const ref = useRef<ViewInstance>(null);
  const breathe = useLoop(3400 + (index % 4) * 350, { delay: index * 130 });
  const glow = useToggle(highlighted, 90);

  const float = useAnimatedStyle(() => ({
    transform: [{ translateY: breathe.value * -3 }, { scale: 1 + glow.value * 0.045 }],
  }));
  const ring = useAnimatedStyle(() => ({ opacity: glow.value }));

  const open = useCallback(() => {
    const node = ref.current;
    if (!node) return onOpen(manifest.id, null);
    node.measureInWindow((x, y, w, h) => {
      onOpen(manifest.id, Number.isFinite(x) && w > 0 ? { x, y, width: w, height: h } : null);
    });
  }, [manifest.id, onOpen]);

  return (
    <Animated.View style={[{ width, height }, float]}>
      <Tap
        onPress={open}
        sound={null}
        hapticKind="medium"
        label={common.openGame(manifest.name, manifest.kind)}
        hint={`${manifest.tagline}. ${common.hub.playersA11y(manifest.players.min, manifest.players.max)}`}
        style={styles.shadow}
        testID={`card-${manifest.id}`}
      >
        <View ref={ref} collapsable={false} style={[styles.card, { width, height, backgroundColor: manifest.background }]}>
          <ArtSlot slot={`card.${manifest.id}` as ImageSlot} style={StyleSheet.absoluteFill}>
            <Card width={width} height={height} animate />
          </ArtSlot>
          <CardLabel game={game} width={width} />
        </View>
      </Tap>
      <Animated.View style={[styles.ring, ring]} />
      <Tap
        onPress={() => onFavorite(manifest.id)}
        sound="good"
        hapticKind="select"
        label={favorite ? common.hub.removeFavorite(manifest.name) : common.hub.addFavorite(manifest.name)}
        style={styles.heart}
      >
        <View style={[styles.heartDisc, favorite && styles.heartOn]}>
          <Icon name="heart" size={18} color={favorite ? H.paper : H.ink} fill={favorite ? H.paper : 'none'} weight={2.4} />
        </View>
      </Tap>
    </Animated.View>
  );
});

export function CardLabel({ game, width }: { game: GameModule; width: number }) {
  const { manifest } = game;
  const { font, size, onImage } = manifest.label;
  const color = (IMAGES[`card.${manifest.id}` as ImageSlot] ? onImage : null) ?? manifest.label.color;
  return (
    <View style={styles.label}>
      <Txt
        numberOfLines={2}
        maxFontSizeMultiplier={1}
        style={{ color, fontFamily: font, fontSize: size * (width / 170), lineHeight: size * (width / 170) * 1.12 }}
      >
        {manifest.name}
      </Txt>
      <View style={styles.meta}>
        <View style={styles.pill}>
          <Icon name="people" size={13} color={H.ink} />
          <Txt style={styles.pillText}>{common.hub.players(manifest.players.min, manifest.players.max)}</Txt>
        </View>
        <View style={styles.pill}>
          <Icon name="clock" size={13} color={H.ink} />
          <Txt style={styles.pillText}>{common.hub.minutes(...manifest.minutes)}</Txt>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: { borderRadius: 22, boxShadow: '0px 6px 14px rgba(22,48,44,0.28)' },
  card: { borderRadius: 22, overflow: 'hidden' },
  ring: {
    position: 'absolute', left: -5, top: -5, right: -5, bottom: -5, borderRadius: 27, borderWidth: 5,
    borderColor: H.tomato, pointerEvents: 'none',
  },
  heart: { position: 'absolute', right: 0, top: 0, width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  heartDisc: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,250,239,0.92)', alignItems: 'center', justifyContent: 'center' },
  heartOn: { backgroundColor: H.tomato },
  label: { position: 'absolute', left: 11, right: 9, bottom: 10, gap: 6 },
  meta: { flexDirection: 'row', gap: 5, flexWrap: 'wrap' },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(255,250,239,0.94)',
    borderRadius: 10, paddingHorizontal: 6, paddingVertical: 3,
  },
  pillText: { fontFamily: H.bold, fontSize: 11.5, color: H.ink },
});
