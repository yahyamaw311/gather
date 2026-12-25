import { createContext } from 'react';

/** Vrai quand les règles ou la boîte de sortie masquent la partie : le temps de jeu s'arrête. */
export const CoveredContext = createContext(false);
