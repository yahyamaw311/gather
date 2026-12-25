/**
 * Inclinaison du téléphone tenu en paysage sur le front, écran vers les autres.
 * Tout est pur : le capteur fournit des mesures, ces fonctions décident.
 */
export interface Vec {
  x: number;
  y: number;
  z: number;
}

/** Déclenche à 35° de la position de repos, se réarme en repassant sous 18°. */
export const TRIGGER = 35;
export const REARM = 18;
export const LOCK_MS = 600;
/** Une calibration téléphone à plat n'aurait pas de sens : le repos reste proche de la verticale. */
const MAX_NEUTRAL = 30;

/** Vecteur gravité dans le repère du téléphone : iOS le donne tel quel, Android et le web donnent l'opposé. */
export function gravity(v: Vec, os: string): Vec {
  return os === 'ios' ? v : { x: -v.x, y: -v.y, z: -v.z };
}

/** Côté du téléphone tourné vers le sol : 1 = bord droit, -1 = bord gauche, 0 = indécis. */
export function lowSide(g: Vec): 1 | -1 | 0 {
  return Math.abs(g.x) < 0.4 ? 0 : g.x > 0 ? 1 : -1;
}

/**
 * Angle de l'écran, en degrés : 0 = vertical, positif = écran vers le sol, négatif = vers le plafond.
 * null si la mesure n'est pas exploitable (secousse, téléphone tenu en portrait).
 */
export function angleOf(g: Vec, side: 1 | -1): number | null {
  const force = Math.hypot(g.x, g.y, g.z);
  if (force < 0.6 || force > 1.6) return null;
  if (Math.hypot(g.x, g.z) < 0.45 * force) return null;
  return (Math.atan2(g.z, g.x * side) * 180) / Math.PI;
}

export interface Calibration {
  sum: number;
  count: number;
  side: 1 | -1;
}
export const startCalibration = (): Calibration => ({ sum: 0, count: 0, side: 1 });

/** Accumule la position de repos pendant le compte à rebours ; repart de zéro si le téléphone est retourné. */
export function calibrate(c: Calibration, g: Vec): Calibration {
  const side = lowSide(g) || c.side;
  const angle = angleOf(g, side);
  if (angle === null || Math.abs(angle) > 60) return c;
  if (side !== c.side) return { sum: angle, count: 1, side };
  // Moyenne glissante : les dernières mesures pèsent plus que la mise en place du téléphone.
  const keep = Math.min(c.count, 12);
  const mean = c.count ? c.sum / c.count : 0;
  return { sum: mean * keep + angle, count: keep + 1, side };
}

export interface Tilt {
  neutral: number;
  side: 1 | -1;
  armed: boolean;
  lockedUntil: number;
  smooth: number | null;
}
export function ready(c: Calibration): Tilt {
  const neutral = c.count ? Math.max(-MAX_NEUTRAL, Math.min(MAX_NEUTRAL, c.sum / c.count)) : 0;
  // Pas armé tant qu'une mesure n'a pas confirmé la position de repos.
  return { neutral, side: c.side, armed: false, lockedUntil: 0, smooth: null };
}

export type TiltEvent = 'trouve' | 'passe' | null;

/** Une mesure du capteur. Un seul événement par geste : il faut revenir au repos pour se réarmer. */
export function step(t: Tilt, g: Vec, now: number): { tilt: Tilt; event: TiltEvent } {
  const raw = angleOf(g, t.side);
  if (raw === null) return { tilt: t, event: null };
  // Le passage de 180° à -180° ne doit pas être lissé.
  const smooth = t.smooth === null || Math.abs(raw - t.smooth) > 180 ? raw : t.smooth + (raw - t.smooth) * 0.5;
  const delta = smooth - t.neutral;
  if (!t.armed) {
    const armed = Math.abs(delta) <= REARM && now >= t.lockedUntil;
    return { tilt: { ...t, smooth, armed }, event: null };
  }
  if (Math.abs(delta) < TRIGGER) return { tilt: { ...t, smooth }, event: null };
  return { tilt: { ...t, smooth, armed: false, lockedUntil: now + LOCK_MS }, event: delta > 0 ? 'trouve' : 'passe' };
}
