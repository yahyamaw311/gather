import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { AVATAR_IDS, GROUP_MAX, NAME_MAX, PLAYER_COLORS, type AvatarId, type Player } from './types';

interface PlayersState {
  players: Player[];
  add: (name: string, avatar?: AvatarId, color?: string) => Player | null;
  update: (id: string, patch: Partial<Omit<Player, 'id'>>) => void;
  remove: (id: string) => void;
  move: (id: string, delta: number) => void;
}

export function cleanName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
}

/** Premier avatar et première couleur encore libres, pour que chacun se distingue. */
export function nextLook(players: readonly Player[]): { avatar: AvatarId; color: string } {
  const usedAvatars = new Set(players.map((p) => p.avatar));
  const usedColors = new Set(players.map((p) => p.color));
  const n = players.length;
  return {
    avatar: AVATAR_IDS.find((a) => !usedAvatars.has(a)) ?? AVATAR_IDS[n % AVATAR_IDS.length]!,
    color: PLAYER_COLORS.find((c) => !usedColors.has(c)) ?? PLAYER_COLORS[n % PLAYER_COLORS.length]!,
  };
}

export function isNameTaken(players: readonly Player[], name: string, exceptId?: string): boolean {
  const key = cleanName(name).toLocaleLowerCase('fr');
  return players.some((p) => p.id !== exceptId && p.name.toLocaleLowerCase('fr') === key);
}

let counter = 0;
function newId(): string {
  counter += 1;
  return `p${Date.now().toString(36)}${counter.toString(36)}`;
}

export const usePlayers = create<PlayersState>()(
  persist(
    (set, get) => ({
      players: [],
      add: (rawName, avatar, color) => {
        const name = cleanName(rawName);
        const { players } = get();
        if (!name || players.length >= GROUP_MAX || isNameTaken(players, name)) return null;
        const look = nextLook(players);
        const player: Player = { id: newId(), name, avatar: avatar ?? look.avatar, color: color ?? look.color };
        set({ players: [...players, player] });
        return player;
      },
      update: (id, patch) =>
        set(({ players }) => ({ players: players.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      remove: (id) => set(({ players }) => ({ players: players.filter((p) => p.id !== id) })),
      move: (id, delta) =>
        set(({ players }) => {
          const from = players.findIndex((p) => p.id === id);
          const to = from + delta;
          if (from < 0 || to < 0 || to >= players.length) return { players };
          const next = [...players];
          const [item] = next.splice(from, 1);
          next.splice(to, 0, item!);
          return { players: next };
        }),
    }),
    {
      name: 'gather/players',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ players: s.players }),
    },
  ),
);
