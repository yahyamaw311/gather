import { Asset } from 'expo-asset';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import { useSettings } from '../settings/store';

/** Module `require()` d'un fichier WAV. */
export type SoundSource = number;

const FADE_STEP_MS = 40;

interface Pool {
  players: AudioPlayer[];
  next: number;
}

interface Ambience {
  source: SoundSource;
  player: AudioPlayer;
  base: number;
  level: number;
  timer: ReturnType<typeof setInterval> | null;
}

/**
 * Moteur audio unique. Il possède tous les lecteurs natifs : un jeu charge sa banque en entrant
 * et la libère en sortant, et l'ambiance est toujours coupée en fondu.
 */
class AudioEngine {
  private pools = new Map<SoundSource, Pool>();
  private ambience: Ambience | null = null;
  private leaving = new Set<AudioPlayer>();
  private ducked = false;
  private suspended = false;
  private effectsMuted = false;
  private ready = false;

  init(): void {
    if (this.ready) return;
    this.ready = true;
    setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
      shouldPlayInBackground: false,
    }).catch(() => undefined);
    useSettings.subscribe((now, before) => {
      if (now.music !== before.music) this.applyAmbience(250);
    });
  }

  /** Copie les fichiers en local dès le démarrage : aucun accès réseau ensuite. */
  async prefetch(sources: readonly SoundSource[]): Promise<void> {
    await Promise.allSettled(sources.map((s) => Asset.fromModule(s).downloadAsync()));
  }

  private create(source: SoundSource): AudioPlayer | null {
    try {
      return createAudioPlayer(source, { updateInterval: 1000 });
    } catch {
      return null;
    }
  }

  load(sources: readonly SoundSource[], voices = 2): void {
    for (const source of sources) {
      if (this.pools.has(source)) continue;
      const players: AudioPlayer[] = [];
      for (let i = 0; i < voices; i++) {
        const p = this.create(source);
        if (p) players.push(p);
      }
      this.pools.set(source, { players, next: 0 });
    }
  }

  unload(sources: readonly SoundSource[]): void {
    for (const source of sources) {
      const pool = this.pools.get(source);
      if (!pool) continue;
      this.pools.delete(source);
      for (const p of pool.players) this.dispose(p);
    }
  }

  private dispose(player: AudioPlayer): void {
    try {
      player.pause();
      player.remove();
    } catch {
      // Lecteur déjà libéré.
    }
  }

  play(source: SoundSource, volume = 1): void {
    if (this.suspended || this.effectsMuted || !useSettings.getState().effects) return;
    if (!this.pools.has(source)) this.load([source]);
    const pool = this.pools.get(source);
    const player = pool?.players[pool.next];
    if (!pool || !player) return;
    pool.next = (pool.next + 1) % pool.players.length;
    try {
      player.volume = volume;
      player.seekTo(0).catch(() => undefined);
      player.play();
    } catch {
      // Un effet manqué ne doit jamais interrompre une partie.
    }
  }

  stop(source: SoundSource): void {
    for (const p of this.pools.get(source)?.players ?? []) {
      try {
        p.pause();
      } catch {
        // Rien à arrêter.
      }
    }
  }

  /** Coupe les effets (touches silencieuses la nuit) sans toucher à l'ambiance. */
  muteEffects(on: boolean): void {
    this.effectsMuted = on;
  }

  setAmbience(source: SoundSource | null, volume = 0.5, fadeMs = 700): void {
    if (this.ambience && this.ambience.source === source) {
      this.ambience.base = volume;
      this.applyAmbience(fadeMs);
      return;
    }
    const old = this.ambience;
    this.ambience = null;
    if (old) this.fadeOutAndDispose(old, fadeMs);
    if (source === null) return;
    const player = this.create(source);
    if (!player) return;
    player.loop = true;
    player.volume = 0;
    this.ambience = { source, player, base: volume, level: 0, timer: null };
    this.applyAmbience(fadeMs);
  }

  duck(on: boolean): void {
    if (this.ducked === on) return;
    this.ducked = on;
    this.applyAmbience(300);
  }

  private targetLevel(a: Ambience): number {
    if (this.suspended || !useSettings.getState().music) return 0;
    return a.base * (this.ducked ? 0.35 : 1);
  }

  private applyAmbience(fadeMs: number): void {
    const a = this.ambience;
    if (!a) return;
    const target = this.targetLevel(a);
    try {
      if (target > 0) a.player.play();
    } catch {
      return;
    }
    this.fade(a, target, fadeMs, () => {
      if (target === 0) {
        try {
          a.player.pause();
        } catch {
          // Lecteur déjà libéré.
        }
      }
    });
  }

  private fade(a: Ambience, target: number, ms: number, done?: () => void): void {
    if (a.timer) clearInterval(a.timer);
    const start = a.level;
    const steps = Math.max(1, Math.round(ms / FADE_STEP_MS));
    let i = 0;
    a.timer = setInterval(() => {
      i += 1;
      a.level = start + ((target - start) * i) / steps;
      try {
        a.player.volume = Math.max(0, Math.min(1, a.level));
      } catch {
        i = steps;
      }
      if (i >= steps) {
        if (a.timer) clearInterval(a.timer);
        a.timer = null;
        done?.();
      }
    }, FADE_STEP_MS);
  }

  private fadeOutAndDispose(a: Ambience, ms: number): void {
    this.leaving.add(a.player);
    this.fade(a, 0, ms, () => {
      this.leaving.delete(a.player);
      this.dispose(a.player);
    });
  }

  /** App en arrière-plan : silence immédiat. */
  suspend(): void {
    if (this.suspended) return;
    this.suspended = true;
    for (const pool of this.pools.values()) {
      for (const p of pool.players) {
        try {
          p.pause();
        } catch {
          // Lecteur déjà libéré.
        }
      }
    }
    for (const p of this.leaving) {
      try {
        p.pause();
      } catch {
        // Lecteur déjà libéré.
      }
    }
    const a = this.ambience;
    if (a) {
      if (a.timer) clearInterval(a.timer);
      a.timer = null;
      a.level = 0;
      try {
        a.player.volume = 0;
        a.player.pause();
      } catch {
        // Lecteur déjà libéré.
      }
    }
  }

  resume(): void {
    if (!this.suspended) return;
    this.suspended = false;
    this.applyAmbience(500);
  }
}

export const audio = new AudioEngine();
