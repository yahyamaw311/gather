import { useCallback, useEffect, useState } from 'react';

import { readJson, writeJson } from '../storage';
import { addCustom, checkCustom, readCustom, type CustomCard, type CustomError } from './custom';

export interface CustomCards {
  cards: CustomCard[];
  /** Ajoute une carte, ou explique pourquoi c'est impossible. */
  add: (text: string, kind: string) => CustomError | null;
  remove: (id: string) => void;
}

/** Cartes écrites par le groupe, gardées sur le téléphone. */
export function useCustomCards(gameId: string): CustomCards {
  const [cards, setCards] = useState<CustomCard[]>([]);
  const key = `custom/${gameId}`;
  useEffect(() => {
    let alive = true;
    void readJson<unknown>(key).then((raw) => {
      if (alive) setCards(readCustom(raw));
    });
    return () => {
      alive = false;
    };
  }, [key]);
  const save = useCallback((next: CustomCard[]) => {
    setCards(next);
    void writeJson(key, next);
  }, [key]);
  const add = useCallback((text: string, kind: string) => {
    const error = checkCustom(cards, text, kind);
    if (!error) save(addCustom(cards, text, kind));
    return error;
  }, [cards, save]);
  const remove = useCallback((id: string) => save(cards.filter((c) => c.id !== id)), [cards, save]);
  return { cards, add, remove };
}
