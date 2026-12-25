import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { useSettings } from './settings/store';

export type HapticKind = 'light' | 'medium' | 'heavy' | 'select' | 'success' | 'warning' | 'error';

let silenced = false;

/** La nuit, dans Valbrume, aucune vibration ne doit trahir le joueur actif. */
export function silenceHaptics(on: boolean): void {
  silenced = on;
}

export function haptic(kind: HapticKind): void {
  if (Platform.OS === 'web' || silenced || !useSettings.getState().haptics) return;
  const run = async () => {
    switch (kind) {
      case 'light': return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      case 'medium': return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      case 'heavy': return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      case 'select': return Haptics.selectionAsync();
      case 'success': return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      case 'warning': return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      case 'error': return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };
  run().catch(() => undefined);
}
