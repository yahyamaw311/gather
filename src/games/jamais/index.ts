import type { GameModule } from '../types';
import { Card } from './art';
import { sounds } from './sounds';
import { S } from './strings';
import { fonts, T } from './theme';

export const jamais: GameModule = {
  manifest: {
    id: 'jamais',
    name: S.name,
    kind: 'Je n’ai jamais',
    tagline: S.tagline,
    players: { min: 3, max: 16 },
    minutes: [10, 30],
    moods: ['confidences', 'rire'],
    keywords: ['aveu', 'secret', 'cartes', 'tropical', 'noix de coco'],
    background: T.jungle,
    label: { color: T.ink, onImage: T.sand, scrim: '#04241F', font: T.title, size: 26 },
  },
  Card,
  sounds,
  fonts,
  load: () => require('./App').default,
};
