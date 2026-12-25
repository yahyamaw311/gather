import { Text, type TextProps } from 'react-native';

/**
 * Texte sans style : chaque jeu l'habille. L'agrandissement système est respecté jusqu'à 1,25×
 * pour que les mots secrets tiennent toujours à l'écran.
 */
export function Txt(props: TextProps) {
  return <Text maxFontSizeMultiplier={1.25} {...props} />;
}

/**
 * Taille de police pour qu'un texte tienne dans une largeur donnée.
 * `ratio` : largeur moyenne d'un caractère, en fraction de la taille de police.
 */
export function fitFont(
  text: string,
  opts: { width: number; max: number; min?: number; ratio?: number; lines?: number },
): number {
  const { width, max, min = 16, ratio = 0.56, lines = 1 } = opts;
  const words = text.split(/[\s-]+/);
  const longest = Math.max(1, ...words.map((w) => w.length));
  const byWord = width / (longest * ratio);
  const byLine = (width * lines * (lines > 1 ? 0.86 : 1)) / (Math.max(1, text.length) * ratio);
  return Math.max(min, Math.min(max, Math.floor(Math.min(byWord, byLine))));
}
