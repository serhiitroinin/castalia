import { defineIcon, part } from '@castalia/dsl';
import { turn } from './_motion.ts';
import { rotateArc } from './rotate-cw.ts';

/** rotate-cw mirrored: counter-clockwise arc, head at the top left (rotate left, undo, reset). No solid. */
export default defineIcon({
  id: 'rotate-ccw',
  tier: 'lean',
  glyph: true,
  tags: ['rotate', 'counterclockwise', 'left', 'reset', 'revert', 'spin'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(rotateArc(ctx, -1), { origin: ctx.p(12, 12) }),
  }),
  motion: { recipes: [turn('arrow', -360, 'hover', 'spin')] },
});
