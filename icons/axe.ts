import { defineIcon, part, path } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { toolHandle, toolPose } from './hammer.ts';

/**
 * Axe head (upright): a short poll right of the handle and a blade that flares left to a curved cutting edge.
 */
const HEAD =
  'M12 5.5H14C15 5.5 15.5 6 15.5 7V9C15.5 10 15 10.5 14 10.5H12C9.75 10.5 8 12.5 6.75 15.25C5.25 12.25 4.75 7.75 6 4.25C7.75 5.1 9.75 5.5 12 5.5Z';
/** Optical balance: the heavy blade sits high, so the tool moves down a little. */
const SHIFT = [0.5, 0.75] as const;

/**
 * Axe: a felling axe in the shared hand-tool pose (as hammer), a curved blade on one side of the head and a
 * short poll on the other. No solid.
 */
export default defineIcon({
  id: 'axe',
  tier: 'standard',
  tags: ['hatchet', 'chop', 'wood', 'lumberjack', 'tool', 'camping'],
  category: 'tools',
  parts: (ctx) => ({
    axe: part([path(toolPose(ctx, HEAD, SHIFT)), toolHandle(ctx, 10.5, SHIFT)], { origin: ctx.p(12, 12) }),
  }),
  motion: { recipes: [wiggle('axe')] },
});
