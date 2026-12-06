// The iOS status bar (time, battery) is painted by the system with the page's theme-color, so the
// sheet's dark backdrop cannot cover it. To dim it evenly with the rest of the screen, the theme-color
// follows the backdrop frame by frame, then goes back to what it was.

/** Same strength as the backdrop: --ink at 22 % over --bg. */
export const DIM = 0.22;

/** Mixes two #rrggbb colors: `amount` of `top` over `base`. */
export function mixHex(base: string, top: string, amount: number): string {
  const parse = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const a = parse(base);
  const b = parse(top);
  return `#${a.map((v, i) => Math.round(v + ((b[i] ?? v) - v) * amount).toString(16).padStart(2, '0')).join('')}`;
}

const metas = () => [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')];
let saved: string[] | null = null;

function setTint(dim: number): void {
  const css = getComputedStyle(document.documentElement);
  const bg = css.getPropertyValue('--bg').trim();
  const ink = css.getPropertyValue('--ink').trim();
  if (!/^#[0-9a-f]{6}$/i.test(bg) || !/^#[0-9a-f]{6}$/i.test(ink)) return;
  const color = mixHex(bg, ink, dim);
  for (const m of metas()) m.content = color;
}

/**
 * Moves the status bar's dimming from `from` to `to` (0 = none, 1 = as dark as the backdrop) over
 * `ms`, with the backdrop's easing. Returns a function that stops it.
 */
export function animateStatusTint(from: number, to: number, ms: number, ease: (t: number) => number): () => void {
  if (saved === null) saved = metas().map((m) => m.content);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = 0;
  const start = performance.now();
  const step = (now: number) => {
    const t = reduce ? 1 : Math.min(1, (now - start) / ms);
    setTint(DIM * (from + (to - from) * ease(t)));
    if (t < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}

/** Puts the theme-color back as it was before the sheet opened. */
export function restoreStatusTint(): void {
  if (saved === null) return;
  metas().forEach((m, i) => (m.content = saved?.[i] ?? m.content));
  saved = null;
}

/** The backdrop fades linearly, so the tint does too. */
export const linear = (t: number) => t;
