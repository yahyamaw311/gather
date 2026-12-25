import type { GameModule } from '../types';
import { Card } from './art';
import { sounds } from './sounds';
import { S } from './strings';
import { fonts, T } from './theme';

export const interdits: GameModule = {
  manifest: {
    id: 'interdits',
    name: S.name,
    kind: 'Mots interdits',
    tagline: S.tagline,
    players: { min: 4, max: 16 },
    minutes: [10, 25],
    moods: ['equipe', 'rire'],
    keywords: ['tabou', 'buzzer', 'deviner', 'équipes', 'bd'],
    background: T.cyan,
    darkStatusBar: true,
    label: { color: T.ink, onImage: T.yellow, scrim: T.ink, font: T.title, size: 34 },
  },
  Card,
  sounds,
  fonts,
  load: () => require('./App').default,
};
