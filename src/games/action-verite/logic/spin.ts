/**
 * Physique de la bouteille : elle glisse sur la table avec un frottement sec (constant)
 * et un frottement de l'air (proportionnel à la vitesse) : ω' = −k·ω − c.
 * La solution exacte donne l'angle à tout instant, donc l'animation ne dépend pas du nombre d'images.
 */
export const AIR = 0.55;
export const TABLE = 2.6;
/** Vitesses en radians par seconde. */
export const MIN_SPEED = 6;
export const MAX_SPEED = 34;

export interface Spin {
  from: number;
  speed: number;
}

/** Durée jusqu'à l'arrêt complet, en secondes. */
export function duration(speed: number): number {
  'worklet';
  return Math.log(1 + (AIR * Math.abs(speed)) / TABLE) / AIR;
}

/** Angle de la bouteille `t` secondes après le lancer. */
export function angleAt(spin: Spin, t: number): number {
  'worklet';
  const way = spin.speed < 0 ? -1 : 1;
  const v = Math.abs(spin.speed);
  const time = Math.max(0, Math.min(t, duration(v)));
  const drift = TABLE / AIR;
  return spin.from + way * (((v + drift) * (1 - Math.exp(-AIR * time))) / AIR - drift * time);
}
export const restAngle = (spin: Spin): number => angleAt(spin, Infinity);

/** Vitesse de rotation donnée par le doigt : position et vitesse mesurées depuis le centre. */
export function flick(x: number, y: number, vx: number, vy: number): number {
  'worklet';
  const r2 = Math.max(x * x + y * y, 900);
  return (x * vy - y * vx) / r2;
}
/** Le lancer du doigt, borné, avec un petit aléa pour que personne ne puisse viser. */
export function launch(raw: number, luck: number): number {
  const way = raw < 0 ? -1 : 1;
  return way * Math.min(MAX_SPEED, Math.max(MIN_SPEED, Math.abs(raw))) * (0.9 + 0.2 * luck);
}

const TURN = Math.PI * 2;
/** Place désignée par le goulot : angle 0 vers le haut, sens horaire, places réparties également. */
export function pointed(angle: number, seats: number): number {
  'worklet';
  const a = ((angle % TURN) + TURN) % TURN;
  return Math.round((a / TURN) * seats) % seats;
}
export const seatAngle = (index: number, seats: number): number => (index / seats) * TURN;
