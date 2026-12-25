import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'gather/';

export async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    return raw === null ? null : (JSON.parse(raw) as T);
  } catch {
    // Donnée illisible : on repart de zéro plutôt que de bloquer le jeu.
    return null;
  }
}

const queues = new Map<string, Promise<void>>();

/** Écrit dans l'ordre des appels, pour qu'une ancienne sauvegarde n'écrase jamais une plus récente. */
export function writeJson(key: string, value: unknown): Promise<void> {
  const previous = queues.get(key) ?? Promise.resolve();
  const next = previous.then(async () => {
    try {
      if (value === null || value === undefined) await AsyncStorage.removeItem(PREFIX + key);
      else await AsyncStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // Stockage plein ou indisponible : la partie en cours continue en mémoire.
    }
  });
  queues.set(key, next);
  return next;
}
