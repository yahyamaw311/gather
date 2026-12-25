export const AVATAR_IDS = [
  'renard', 'hibou', 'ours', 'chat', 'grenouille', 'panda', 'lapin', 'pieuvre',
  'requin', 'toucan', 'herisson', 'robot', 'fantome', 'dino', 'lion', 'extra',
] as const;
export type AvatarId = (typeof AVATAR_IDS)[number];

export const PLAYER_COLORS = [
  '#F2542D', '#F5B82E', '#1E9E6A', '#2D7DD2', '#E84A8A', '#12B5C9',
  '#8A5A2B', '#7AB51D', '#C62839', '#3D4E8A', '#FF8A3D', '#5D6B73',
] as const;

export interface Player {
  id: string;
  name: string;
  avatar: AvatarId;
  color: string;
}

export const NAME_MAX = 12;
export const GROUP_MAX = 24;
