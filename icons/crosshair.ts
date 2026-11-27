import { circle, defineIcon, line, part, type Ctx } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The reticle (UI units, centrelines, about 12 12): a ring of 6.5 and four hairs on the axes that run from the
 * live area's edge in through the ring and stop short of the centre, leaving an open gap (half-width 3, 3.5 at
 * 16) where the aim point is. The hairs cross the ring rather than stopping at it (locate's ticks stop at its
 * ring) and there is no second ring or bullseye (target), so the three stay apart.
 */
const RING = 6.5;
const gapOf = (k: number): number => (k > 2 ? 3.5 : 3);

/** Crosshair: a gun-sight reticle, ring and four hairs with an open centre. No solid. */
export default defineIcon({
  id: 'crosshair',
  tier: 'standard',
  tags: ['reticle', 'aim', 'sight', 'precision', 'select point', 'centre'],
  category: 'design',
  parts: (ctx) => {
    const { p, s, hw } = ctx;
    const out = 10 - hw / s(1);
    const g = gapOf(strokeK(ctx));
    return {
      ring: part([circle(p(12, 12), s(RING))], { origin: p(12, 12) }),
      hairs: part(
        [
          line(p(12, 12 - out), p(12, 12 - g)),
          line(p(12 + g, 12), p(12 + out, 12)),
          line(p(12, 12 + g), p(12, 12 + out)),
          line(p(12 - out, 12), p(12 - g, 12)),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
});
