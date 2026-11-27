import { defineIcon, line, part, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { blurDots } from './blur.ts';

/** The smallest dot (UI units) worth keeping beside the slash; anything that would have to shrink below it drops. */
const MIN_R = 0.7;

/**
 * Blur-off: blur.ts's dot field crossed by the `off` slash (full diagonal, as globe-off). As camera's `clearOf`
 * cuts strokes back, every dot keeps the badge gap (1.5) of ink clear of the slash: the dots on the diagonal drop
 * out, and the ones beside it shrink to fit or, below 0.7, drop too. No solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'blur-off',
  tier: 'standard',
  tags: ['no blur', 'sharp', 'clear', 'disable', 'filter', 'slash'],
  category: 'design',
  parts: (ctx) => {
    const { grid, stroke, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    // Room for a dot at q: its distance to the slash (the main diagonal) less the slash's half-stroke and the gap.
    const fit = (q: Vec, r: number): number => {
      const room = (Math.abs(q[0] - q[1]) / Math.SQRT2 - stroke / 2 - grid.badge.gap) / s(1);
      const kept = Math.min(r, room);
      return kept >= MIN_R ? kept : 0;
    };
    return {
      dots: part(blurDots(ctx, fit)),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
