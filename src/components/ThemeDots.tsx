import type { ThemeColor } from '../cards/types.ts';
import { themeStyle } from './themeStyle.ts';

/** The colors of a chapter's themes, as small dots: the same colors as in its fiche. Decorative. */
export function ThemeDots({ couleurs }: { couleurs: readonly ThemeColor[] }) {
  if (couleurs.length === 0) return null;
  return (
    <span className="theme-dots" aria-hidden="true">
      {couleurs.map((c, i) => (
        <span key={i} className="dot" style={themeStyle(c)} />
      ))}
    </span>
  );
}
