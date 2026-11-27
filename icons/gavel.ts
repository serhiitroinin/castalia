import { defineIcon, line, part, path } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { toolHandle, toolPose } from './hammer.ts';

/**
 * Gavel head (upright): a barrel, its long sides bowed out, with a band near each end (from 24px) marking the two
 * striking faces.
 */
const HEAD =
  'M6.75 4.75C9.5 3.6 14.5 3.6 17.25 4.75C17.85 5 18 5.4 18 6V9C18 9.6 17.85 10 17.25 10.25C14.5 11.4 9.5 11.4 6.75 10.25C6.15 10 6 9.6 6 9V6C6 5.4 6.15 5 6.75 4.75Z';
const BANDS = 'M9 4.15V10.85M15 4.15V10.85';
/** Optical balance against the sound block at the lower right: the mallet moves left a little. */
const SHIFT = [-0.5, 0] as const;

/**
 * Gavel: the judge's mallet in the shared hand-tool pose (as hammer), a barrel-shaped double head instead of the
 * claw, and the round sound block it strikes lying flat at the lower right. No solid.
 */
export default defineIcon({
  id: 'gavel',
  tier: 'standard',
  tags: ['court', 'law', 'judge', 'justice', 'auction', 'verdict', 'legal'],
  category: 'tools',
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      gavel: part(
        [path(toolPose(ctx, HEAD, SHIFT)), path(toolPose(ctx, BANDS, SHIFT), { min: 24 }), toolHandle(ctx, 11, SHIFT)],
        { origin: p(12, 12) },
      ),
      block: part([line(p(13.5, 21), p(21, 21))]),
    };
  },
  motion: { recipes: [wiggle('gavel')] },
});
