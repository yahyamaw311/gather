import type { GameModule } from '../types';
import { Card } from './art';
import { sounds } from './sounds';
import { S } from './strings';
import { fonts, T } from './theme';

export const undercover: GameModule = {
  manifest: {
    id: 'undercover',
    name: S.name,
    kind: 'Undercover',
    tagline: S.tagline,
    players: { min: 4, max: 12 },
    minutes: [10, 25],
    moods: ['bluff'],
    keywords: ['infiltré', 'taupe', 'mots proches', 'agent', 'vote', 'mister white'],
    background: T.desk,
    label: { color: T.paper, scrim: '#1D1009', font: T.title, size: 25 },
  },
  Card,
  sounds,
  fonts,
  load: () => require('./App').default,
};
