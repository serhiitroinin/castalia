import { arc, defineIcon, part } from '@castalia/dsl';
import { turn } from './_motion.ts';

/**
 * The open arc: circle-plus's ring (radius 10 − half a stroke, ink on the circle keyline), three quarters of
 * it, from 12 o'clock clockwise round to 9 o'clock, so the gap sits at the top left where the spin reads as
 * leading into it.
 */
export const ARC = { start: -90, end: 180 } as const;

/** Open-arc spinner. A status glyph: no solid. Motion: a full clockwise turn on loop, about the centre. */
export default defineIcon({
  id: 'loader-circle',
  tier: 'lean',
  glyph: true,
  tags: ['loading', 'spinner', 'progress', 'waiting', 'busy', 'arc'],
  category: 'status',
  parts: ({ p, s, hw }) => ({
    arc: part([arc(p(12, 12), s(10) - hw, ARC.start, ARC.end)], { origin: p(12, 12) }),
  }),
  motion: { recipes: [turn('arc', 360, 'loop', 'spin')] },
});
