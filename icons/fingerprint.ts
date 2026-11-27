import { defineIcon, line, part, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Ring spacing (UI units): the ink gap must hold a stroke, so 3 at 24, 3.6 at 20, 4.5 at 16. */
export const ridgeStep = ({ stroke, s }: Ctx): number => Math.max(3, (2 * stroke) / s(1));

/**
 * How far each ridge's legs run below the arch centre, as fractions of the outer radius [left, right], from
 * the outside in: the outer ridge barely turns down, each one inside runs further, so the print tapers.
 */
const LEGS: readonly (readonly [number, number])[] = [
  [0.6, 0.3],
  [1, 0.75],
  [1.05, 0.95],
  [1.05, 0.95],
];

/**
 * A fingerprint in UI units: nested arches on centre `c`, the outer one `W` wide (half-width) and `H` tall,
 * each next one a `ridgeStep` in on every side, so the print stands taller than wide as a fingertip does.
 * Ridges step in while the arch is still wider than a gap; each has a pair of uneven legs; a centre line
 * follows when the last arch leaves a full gap around it.
 */
export function fingerprint(ctx: Ctx, { c = [12, 12], W = 8.5, H = 9.5 }: { c?: Vec; W?: number; H?: number } = {}): Element[] {
  const { p, s } = ctx;
  const step = ridgeStep(ctx);
  const [x, y] = c;
  const ws: number[] = [];
  for (let w = W; w >= step * 0.6 && ws.length < LEGS.length; w -= step) ws.push(w);
  // Half an ellipse as two quarter cubics (the path parser takes circular arcs only).
  const k = 0.5523;
  const els: Element[] = ws.map((w, i) => {
    const r = H - i * step;
    const [l, rr] = LEGS[i]!;
    const d =
      `M${x - w} ${y + l * H}V${y}C${x - w} ${y - k * r} ${x - k * w} ${y - r} ${x} ${y - r}` +
      `C${x + k * w} ${y - r} ${x + w} ${y - k * r} ${x + w} ${y}V${y + rr * H}`;
    return path(transformPath(d, { scale: s(1) }));
  });
  if (ws[ws.length - 1]! >= step) els.push(line(p(x, y), p(x, y + 0.6 * H)));
  return els;
}

/**
 * Fingerprint: nested arches with uneven legs, three ridges and a centre line at 24, fewer at 20 and 16 so
 * every ridge keeps a full stroke of air (`ridgeStep`). fingerprint-scan frames a smaller one. No solid.
 * Motion: the print lifts on hover.
 */
export default defineIcon({
  id: 'fingerprint',
  tier: 'standard',
  tags: ['biometric', 'touch', 'identity', 'authentication', 'unlock', 'print'],
  category: 'security',
  parts: (ctx) => ({ print: part(fingerprint(ctx), { origin: ctx.p(12, 12) }) }),
  motion: { recipes: [nudge('print', [0, -1], 'hover', 'touch')] },
});
