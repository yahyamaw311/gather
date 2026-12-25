import * as Speech from 'expo-speech';

import { useSettings } from '../settings/store';
import { audio } from './engine';

export interface FrenchVoice {
  id: string;
  label: string;
  language: string;
  enhanced: boolean;
}

let voices: FrenchVoice[] | null = null;

export async function listFrenchVoices(): Promise<FrenchVoice[]> {
  if (voices && voices.length > 0) return voices;
  try {
    const all = await Speech.getAvailableVoicesAsync();
    voices = all
      .filter((v) => v.language.toLowerCase().replace('_', '-').startsWith('fr'))
      .map((v) => ({
        id: v.identifier,
        label: v.name,
        language: v.language.replace('_', '-'),
        enhanced: v.quality === Speech.VoiceQuality.Enhanced,
      }))
      .sort((a, b) => Number(b.enhanced) - Number(a.enhanced) || a.language.localeCompare(b.language));
  } catch {
    voices = [];
  }
  return voices;
}

function chosenVoice(): FrenchVoice | undefined {
  const wanted = useSettings.getState().voiceId;
  return voices?.find((v) => v.id === wanted) ?? voices?.[0];
}

/** Durée de lecture estimée : sert de filet si le moteur vocal ne signale jamais la fin. */
export function estimateSpeechMs(text: string): number {
  return 900 + text.length * 72;
}

let ticket = 0;

/**
 * Lit un texte et se termine quand la voix a fini. Voix coupée ou moteur absent :
 * la promesse attend le temps de lecture estimé, pour que la nuit garde le même rythme.
 */
export async function narrate(text: string, opts: { force?: boolean } = {}): Promise<void> {
  const mine = ++ticket;
  const fallback = estimateSpeechMs(text);
  if (!useSettings.getState().narrator && !opts.force) {
    await wait(fallback, () => mine !== ticket);
    return;
  }
  await listFrenchVoices();
  if (mine !== ticket) return;
  await Speech.stop().catch(() => undefined);
  if (mine !== ticket) return;
  audio.duck(true);
  const voice = chosenVoice();
  await new Promise<void>((resolve) => {
    let settled = false;
    let failed = false;
    const started = Date.now();
    const finish = () => {
      if (settled) return;
      settled = true;
      clearInterval(guard);
      resolve();
    };
    const guard = setInterval(() => {
      const elapsed = Date.now() - started;
      if (mine !== ticket) finish();
      else if (failed && elapsed > fallback) finish();
      else if (elapsed > fallback * 2.2 + 3000) finish();
    }, 100);
    try {
      Speech.speak(text, {
        language: voice?.language ?? 'fr-FR',
        voice: voice?.id,
        rate: 0.92,
        pitch: 0.95,
        onDone: finish,
        onStopped: finish,
        onError: () => {
          failed = true;
        },
      });
    } catch {
      failed = true;
    }
  });
  if (mine === ticket) audio.duck(false);
}

export function stopNarration(): void {
  ticket += 1;
  Speech.stop().catch(() => undefined);
  audio.duck(false);
}

function wait(ms: number, cancelled: () => boolean): Promise<void> {
  return new Promise((resolve) => {
    const started = Date.now();
    const timer = setInterval(() => {
      if (cancelled() || Date.now() - started >= ms) {
        clearInterval(timer);
        resolve();
      }
    }, 80);
  });
}
