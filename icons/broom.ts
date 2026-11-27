import { defineIcon, part, path } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { toolPose } from './hammer.ts';

/**
 * Broom (upright, before the turn): a long handle down the centre line into a short binding, then a fan of
 * bristles that widens to a straight sweeping edge, with a bristle line down the middle from 24px.
 */
const HANDLE = 'M12 1V12.5';
const HEAD = 'M10 12.5H14L16.75 21.25H7.25Z';
const BRISTLES = 'M12 16.5V21.25';
/** Optical balance: the bristles carry the weight at the lower left, so the broom moves up and right. */
const SHIFT = [0.75, -0.75] as const;

/**
 * Broom: a sweeping broom in the hand-tool turn (as hammer) but held the other way up: handle to the upper right,
 * bristles sweeping at the lower left. No solid.
 */
export default defineIcon({
  id: 'broom',
  tier: 'standard',
  tags: ['sweep', 'clean', 'cleanup', 'tidy', 'clear', 'housekeeping'],
  category: 'tools',
  parts: (ctx) => ({
    broom: part(
      [
        path(toolPose(ctx, HANDLE, SHIFT)),
        path(toolPose(ctx, HEAD, SHIFT)),
        path(toolPose(ctx, BRISTLES, SHIFT), { min: 24 }),
      ],
      { origin: ctx.p(12, 12) },
    ),
  }),
  motion: { recipes: [wiggle('broom')] },
});
