import { arc, defineIcon, dot, part } from '@castalia/dsl';

/** Dot angles on the open half (degrees, 0° = east, clockwise on screen), 30° apart from 30° past each arc end. */
const DOTS = [120, 150, 180, 210, 240] as const;

/**
 * Progress: circle-plus's ring (ink on the circle keyline) half drawn, from 12 o'clock clockwise to 6 o'clock,
 * the half still to go marked by five dots on the same circle, 30° apart (4.7 of centreline at 16, so each keeps its air). Reads as a task half done; unlike
 * loader-circle it has no gap to spin into. No solid.
 */
export default defineIcon({
  id: 'progress',
  tier: 'standard',
  tags: ['progress', 'loading', 'status', 'pending', 'partial', 'percent'],
  category: 'actions',
  parts: ({ p, s, hw }) => {
    const r = s(10) - hw;
    const c = p(12, 12);
    return {
      done: part([arc(c, r, -90, 90)], { origin: c }),
      todo: part(
        DOTS.map((a) => dot([c[0] + r * Math.cos((a * Math.PI) / 180), c[1] + r * Math.sin((a * Math.PI) / 180)])),
        { origin: c },
      ),
    };
  },
});
