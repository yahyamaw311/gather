import type { ComponentType } from 'react';

export type Mood = 'bluff' | 'equipe' | 'rire' | 'frisson' | 'confidences';

export interface GameManifest {
  id: string;
  /** Nom original dans Gather. */
  name: string;
  /** Famille de jeu, telle qu'on la cherche : « Imposteur », « Mimes »… */
  kind: string;
  tagline: string;
  players: { min: number; max: number };
  minutes: [number, number];
  moods: Mood[];
  /** Mots-clés de recherche supplémentaires. */
  keywords: string[];
  /** Couleur de fond pendant l'ouverture. */
  background: string;
  /** Heure et batterie en foncé, pour un jeu dont le haut d'écran est clair. */
  darkStatusBar?: boolean;
  /** Couleurs de l'étiquette sur l'affiche du hub. */
  label: {
    color: string;
    /** Couleur quand une image remplace l'illustration : le bas des affiches fournies est sombre. */
    onImage?: string;
    /** Couleur du voile posé sous le nom quand une image est fournie. */
    scrim: string;
    font: string;
    size: number;
  };
}

export interface CardProps {
  width: number;
  height: number;
  /** Faux hors de l'écran ou en animations réduites. */
  animate: boolean;
}

export interface GameModule {
  manifest: GameManifest;
  Card: ComponentType<CardProps>;
  sounds: Record<string, number>;
  /** Polices du jeu : nom de famille → fichier. */
  fonts: Record<string, number>;
  /** Chargé seulement à l'ouverture du jeu, mais présent dans l'app : aucun réseau. */
  load: () => ComponentType;
}
