import type { GameModule } from '../types';
import { Card } from './art';
import { sounds } from './sounds';
import { S } from './strings';
import { fonts, T } from './theme';

export const front: GameModule = {
  manifest: {
    id: 'front',
    name: S.name,
    kind: 'Mot sur le front',
    tagline: S.tagline,
    players: { min: 2, max: 16 },
    minutes: [5, 20],
    moods: ['rire'],
    keywords: ['deviner', 'incliner', 'front', 'mots', 'devine tête'],
    background: T.blue,
    label: { color: '#FFFFFF', scrim: T.night, font: T.title, size: 19 },
  },
  Card,
  sounds,
  fonts,
  load: () => require('./App').default,
};
