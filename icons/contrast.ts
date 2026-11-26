import { arc, circle, defineIcon, part, path, type Ctx, type Element } from '@castalia/dsl';

/**
 * A filled right half-disc drawn in strokes, for the outline variants: the half-disc outline (flat side on the
 * centre line) plus concentric half arcs inside it, two thirds of a stroke apart (1 px, on the snap grid), so
 * neighbours overlap and read as one fill. `ink` is the outer ink radius in UI units.
 */
export function filledHalf(ctx: Pick<Ctx, 'p' | 's' | 'stroke'>, ink: number): Element[] {
  const { p, s, stroke } = ctx;
  const w = stroke / s(1);
  const step = (2 / 3) * w;
  const outer = ink - w / 2;
  const out: Element[] = [path(halfDisc(ctx, outer, 1))];
  for (let r = outer - step; r > 0; r -= step) {
    out.push(arc(p(12, 12), s(r), -90, 90));
    if (r <= w) break;
  }
  return out;
}

/** Half-disc path data (active grid) of radius `r` UI units; `side` 1 bulges right, -1 left. */
function halfDisc({ p, s }: Pick<Ctx, 'p' | 's'>, r: number, side: 1 | -1): string {
  const [x, y0] = p(12, 12 - r);
  const [, y1] = p(12, 12 + r);
  const R = s(r);
  return `M${x} ${y0}A${R} ${R} 0 0 ${side === 1 ? 1 : 0} ${x} ${y1}Z`;
}

/**
 * circle-plus's ring with its right half filled, a stroke clear of the ring: dark against light.
 * Solid: filled disc with the left half cut out (radius 10 − two strokes), the same picture inverted to a
 * selected state.
 */
export default defineIcon({
  id: 'contrast',
  tier: 'standard',
  tags: ['adjust', 'tone', 'exposure', 'theme', 'dark mode', 'accessibility'],
  category: 'media',
  solid: true,
  parts: (ctx) => {
    const { p, s, hw, stroke, solid } = ctx;
    const k = stroke / s(1);
    if (solid) {
      return {
        disc: part([circle(p(12, 12), s(10) - hw, { fill: true }), path(halfDisc(ctx, 10 - 2 * k, -1), { hole: true })]),
      };
    }
    return {
      ring: part([circle(p(12, 12), s(10) - hw)]),
      half: part(filledHalf(ctx, 10 - 2 * k)),
    };
  },
});
