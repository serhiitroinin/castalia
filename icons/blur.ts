import { defineIcon, part, path, type Ctx, type Element, type Vec } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/** The dot field's lattice (UI units, centres): border-all's ticks, 3 to 21 every 4.5, a 5 × 5 field about 12 12. */
const TICKS = [3, 7.5, 12, 16.5, 21] as const;

/**
 * Dot radius (UI units, ink) by squared distance from the centre in lattice steps: biggest in the middle,
 * shrinking toward the rim, the corners (8) dropped so the field rounds off into a soft spot. Neighbours sit 4.5
 * apart, so each pair of neighbouring radii leaves at least a stroke of ink between them (sum ≤ 3 at 24, ≤ 2.7
 * at 20). A dot can't be smaller than the stroke's round cap, so the rim dots are half a stroke.
 * At 16 the cap is 1.125 and the 4.5 lattice leaves no room to grade, so the field thins to a checkerboard (dots
 * where the steps sum even, 6.4 apart on the diagonal): a big centre, four mid dots on the diagonals, four cap-size
 * dots at the edge midpoints.
 */
const RADII: Record<'16' | '20' | '24', Record<number, number>> = {
  24: { 0: 1.6, 1: 1.25, 2: 1.05, 4: 0.85, 5: 0.75 },
  20: { 0: 1.5, 1: 1.2, 2: 1.05, 4: 0.95, 5: 0.9 },
  16: { 0: 1.9, 2: 1.45, 4: 1.125 },
};

/**
 * A filled disc of ink radius `R` (target units) drawn with the stroke: a zero-length dot when `R` is the round
 * cap, else a circle of radius `R - hw` with a centre dot, so the stroke closes over the middle (up to 3·hw).
 */
function disc([x, y]: Vec, R: number, hw: number): string {
  if (R <= hw + 0.01) return `M${x} ${y}h0`;
  const r = R - hw;
  const ring = `M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`;
  return `${ring}M${x} ${y}h0`;
}

/**
 * The blur mark: a field of round dots on a 4.5 lattice that shrink from the centre out, the established picture
 * of a soft-focus spot. Dots of one size share a path, so the field costs one element per size. `keep` may drop
 * or shrink a dot (blur-off clears its slash): it gets the dot's centre (target units) and radius (UI units) and
 * returns the radius to draw, or 0 to drop it. Shared by blur and blur-off.
 */
export function blurDots(ctx: Ctx, keep: (c: Vec, r: number) => number = (_c, r) => r): Element[] {
  const { p, s, hw } = ctx;
  const k = strokeK(ctx);
  const radii = RADII[k > 2 ? '16' : k > 1.6 ? '20' : '24'];
  const cap = hw / s(1);
  const bySize = new Map<number, string>();
  TICKS.forEach((x, i) =>
    TICKS.forEach((y, j) => {
      const d2 = (i - 2) ** 2 + (j - 2) ** 2;
      const r0 = radii[d2];
      if (r0 === undefined) return;
      const c = p(x, y);
      const r = Math.max(keep(c, r0), 0);
      if (r === 0) return;
      const R = Math.max(r, cap);
      bySize.set(R, (bySize.get(R) ?? '') + disc(c, s(R), hw));
    }),
  );
  return [...bySize.values()].map((d) => path(d));
}

/** Blur: a soft spot of dots, largest in the middle and shrinking toward the edge. No solid. */
export default defineIcon({
  id: 'blur',
  tier: 'standard',
  tags: ['soften', 'gaussian', 'defocus', 'filter', 'effect', 'photo'],
  category: 'design',
  parts: (ctx) => ({ dots: part(blurDots(ctx)) }),
});
