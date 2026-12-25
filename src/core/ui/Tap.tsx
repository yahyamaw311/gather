import { useCallback, useRef, type ReactNode } from 'react';
import { Pressable, type AccessibilityRole, type Insets, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { haptic, type HapticKind } from '../haptics';
import { useTapSound } from './sound-context';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface TapProps {
  onPress: () => void;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Nom du son dans la banque du jeu ; null pour une touche silencieuse. */
  sound?: string | null;
  hapticKind?: HapticKind | null;
  scaleTo?: number;
  /** Enfoncement vertical en points, pour les boutons en relief. */
  sink?: number;
  disabled?: boolean;
  label?: string;
  hint?: string;
  role?: AccessibilityRole;
  selected?: boolean;
  checked?: boolean;
  hitSlop?: Insets | number;
  testID?: string;
}

/** Zone tactile sans apparence : son, vibration, enfoncement et garde anti-double appui. */
export function Tap({
  onPress, children, style, sound = 'tap', hapticKind = 'light', scaleTo = 0.965, sink = 0,
  disabled = false, label, hint, role = 'button', selected, checked, hitSlop, testID,
}: TapProps) {
  const pressed = useSharedValue(0);
  const play = useTapSound();
  const last = useRef(0);

  const animated = useAnimatedStyle(() => ({
    transform: [{ translateY: pressed.value * sink }, { scale: 1 - pressed.value * (1 - scaleTo) }],
  }));

  const press = useCallback(() => {
    const now = Date.now();
    if (now - last.current < 220) return;
    last.current = now;
    if (sound) play(sound);
    if (hapticKind) haptic(hapticKind);
    onPress();
  }, [hapticKind, onPress, play, sound]);

  return (
    <AnimatedPressable
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled, selected, checked }}
      disabled={disabled}
      hitSlop={hitSlop}
      onPress={press}
      onPressIn={() => {
        pressed.set(withTiming(1, { duration: 70 }));
      }}
      onPressOut={() => {
        pressed.set(withSpring(0, { damping: 14, stiffness: 320 }));
      }}
      style={[style, animated]}
      testID={testID}
    >
      {children}
    </AnimatedPressable>
  );
}
