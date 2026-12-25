import type { GameModule } from '../types';
import { Card } from './art';
import { sounds } from './sounds';
import { S } from './strings';
import { fonts, T } from './theme';

export const loupGarou: GameModule = {
  manifest: {
    id: 'loup-garou',
    name: S.name,
    kind: 'Loup-garou',
    tagline: S.tagline,
    players: { min: 6, max: 16 },
    minutes: [20, 45],
    moods: ['bluff', 'frisson'],
    keywords: ['village', 'nuit', 'loup', 'voyante', 'sorcière', 'rôles', 'narrateur'],
    background: T.night,
    label: { color: T.moon, scrim: T.deep, font: T.title, size: 32 },
  },
  Card,
  sounds,
  fonts,
  load: () => require('./App').default,
};
