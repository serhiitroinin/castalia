import { defineIcon, part } from '@castalia/dsl';
import { turn } from './_motion.ts';
import { clockHands, CLOCK_C, clockR, strokeK } from './clock.ts';
import { rotateArc } from './rotate-cw.ts';

/**
 * History: clock's face with the ring opened into rotate-ccw's arc (circle-plus's ring, a 70° gap at the left,
 * arrow-right's open head at the top left pointing counter-clockwise), holding clock's bent hands. Time going
 * back: recent activity, version history. No solid. Motion: the hands turn back.
 */
export default defineIcon({
  id: 'history',
  tier: 'standard',
  tags: ['recent', 'past', 'activity', 'log', 'restore', 'time'],
  category: 'time',
  parts: (ctx) => ({
    face: part(rotateArc(ctx, -1), { origin: ctx.p(...CLOCK_C) }),
    hands: part([clockHands(ctx, CLOCK_C, clockR(strokeK(ctx)))], { origin: ctx.p(...CLOCK_C) }),
  }),
  motion: { recipes: [turn('hands', -360, 'hover', 'rewind')] },
});
