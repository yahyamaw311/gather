import type { GameModule } from '../types';
import { Card } from './art';
import { sounds } from './sounds';
import { S } from './strings';
import { fonts, T } from './theme';

export const actionVerite: GameModule = {
  manifest: {
    id: 'action-verite',
    name: S.name,
    kind: 'Action ou vérité',
    tagline: S.tagline,
    players: { min: 2, max: 16 },
    minutes: [10, 40],
    moods: ['rire', 'confidences'],
    keywords: ['bouteille', 'défi', 'gage', 'fête', 'vérité'],
    background: T.night,
    label: { color: T.gold, scrim: '#23061A', font: T.title, size: 18 },
  },
  Card,
  sounds,
  fonts,
  load: () => require('./App').default,
};
