import type { GameModule } from '../types';
import { Card } from './art';
import { sounds } from './sounds';
import { S } from './strings';
import { fonts, T } from './theme';

export const espion: GameModule = {
  manifest: {
    id: 'espion',
    name: S.name,
    kind: 'Espion',
    tagline: S.tagline,
    players: { min: 4, max: 10 },
    minutes: [6, 12],
    moods: ['bluff'],
    keywords: ['lieu', 'questions', 'voyage', 'accusation', 'rôle'],
    background: T.sea,
    darkStatusBar: true,
    label: { color: T.navy, onImage: T.paper, scrim: T.ink, font: T.title, size: 22 },
  },
  Card,
  sounds,
  fonts,
  load: () => require('./App').default,
};
