import { arc, circle, defineIcon, part } from '@castalia/dsl';
import { turn } from './_motion.ts';

/** Spindle hole radius: r 2.5 at 20 and up; r 3 at 16, so the hole stays open at stroke 2.25 instead of reading as a dot. */
const holeR = (stroke: number): number => (stroke > 2 ? 3 : 2.5);

/**
 * Disc: a ring on the circle keyline (like circle-plus) with a spindle hole and a short sheen arc,
 * upper left between hole and rim (the house highlight), from 20px. Solid: filled disc, the hole cut
 * as a disc and the sheen cut out as a stroke.
 */
export default defineIcon({
  id: 'disc',
  tier: 'standard',
  tags: ['cd', 'dvd', 'album', 'record', 'music', 'vinyl'],
  category: 'media',
  solid: true,
  parts: ({ p, s, hw, solid, stroke }) => {
    const r = holeR(stroke / s(1));
    return {
      platter: part(
        [
          circle(p(12, 12), s(10) - hw, { fill: true }),
          solid ? circle(p(12, 12), s(r) + hw, { hole: true }) : circle(p(12, 12), s(r)),
          arc(p(12, 12), s(6), 200, 250, { knock: true, min: 20 }),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
  motion: { recipes: [turn('platter', 180, 'hover', 'spin')] },
});
