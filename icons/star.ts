import { arc, defineIcon, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { pop } from './_motion.ts';

/** Outer radius (centreline) and the inner vertices' share of it: a full, friendly star, as on bookmark-star. */
export const STAR_R = 10.5;
const INNER = 0.5;

/** The star's box runs −R … 0.81R about its centre: drop the centre so the box sits on y = 12. */
export const STAR_C: readonly [number, number] = [12, 12 + 0.0955 * STAR_R];

/**
 * The soft five-point star, top point up: tips at reach 2 (1.5 at 16px, where the stroke already rounds
 * them), the inner corners eased at 1.5. Shared by star-half and star-off.
 */
export function starShape(ctx: Ctx, options: Element['options'] = {}): Element {
  const { s, stroke } = ctx;
  const tip = stroke / s(1) > 2 ? 1.5 : 2;
  return polygon(
    starVertices(ctx).map((v, i) => [...v, s(i % 2 ? 1.5 : tip)] as [number, number, number]),
    options,
  );
}

/** The star's ten corners in the active grid, clockwise from the top tip (tips at even indices). */
export function starVertices({ p }: Pick<Ctx, 'p'>): Vec[] {
  const [cx, cy] = STAR_C;
  return Array.from({ length: 10 }, (_, i) => {
    const t = (i * Math.PI) / 5;
    const r = i % 2 ? INNER * STAR_R : STAR_R;
    return p(cx + r * Math.sin(t), cy - r * Math.cos(t));
  });
}

/**
 * Star: a soft five-point star (inner radius half the outer, rounded tips), the house highlight in the
 * upper left from 24px. Solid: filled, the highlight cut out. Motion: pops in when set.
 */
export default defineIcon({
  id: 'star',
  tier: 'standard',
  tags: ['favourite', 'rating', 'starred', 'featured', 'important', 'review'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      star: part(
        [
          starShape(ctx, { fill: true }),
          arc(p(STAR_C[0], STAR_C[1]), s(2.75), 215, 260, { knock: true, min: 24 }),
        ],
        { origin: p(STAR_C[0], STAR_C[1]) },
      ),
    };
  },
  motion: { recipes: [pop(['star'], 'state', 'star')] },
});
