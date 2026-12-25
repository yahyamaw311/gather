import type { GameModule } from '../types';
import { Card } from './art';
import { sounds } from './sounds';
import { S } from './strings';
import { fonts, T } from './theme';

export const mimes: GameModule = {
  manifest: {
    id: 'mimes',
    name: S.name,
    kind: 'Mimes',
    tagline: S.tagline,
    players: { min: 4, max: 16 },
    minutes: [15, 35],
    moods: ['equipe', 'rire'],
    keywords: ['théâtre', 'mime', 'deviner', 'équipes', 'trois manches'],
    background: T.velvetDark,
    label: { color: T.cream, scrim: '#1A0B0E', font: T.title, size: 24 },
  },
  Card,
  sounds,
  fonts,
  load: () => require('./App').default,
};
