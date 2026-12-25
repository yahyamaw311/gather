import type { GameModule } from '../types';
import { Card } from './art';
import { sounds } from './sounds';
import { S } from './strings';
import { fonts, T } from './theme';

export const imposteur: GameModule = {
  manifest: {
    id: 'imposteur',
    name: S.name,
    kind: 'Imposteur',
    tagline: S.tagline,
    players: { min: 3, max: 12 },
    minutes: [10, 20],
    moods: ['bluff', 'frisson'],
    keywords: ['mot secret', 'menteur', 'bluff', 'vote', 'enquête', 'suspect'],
    background: T.black,
    label: { color: T.white, scrim: T.black, font: T.title, size: 29 },
  },
  Card,
  sounds,
  fonts,
  load: () => require('./App').default,
};
