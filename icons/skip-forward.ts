import { defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { barGap } from './chevron-last.ts';
import { playTriangle } from './play.ts';
import { PLAY } from './step-forward.ts';

/**
 * Track skip: the soft play triangle running into a full-height bar at its tip ("to the end"), where
 * step-forward keeps a shorter bar behind the base. Bar `barGap` past the tip, as tall as the triangle.
 * `dir` 1 points right (next), -1 left (previous). The group is centred, nudged 0.25 toward the base.
 */
export function skipParts(ctx: Ctx, dir: 1 | -1) {
  const { p } = ctx;
  const width = PLAY.along + barGap;
  const base = 12 - dir * (width / 2 + 0.25);
  const bar = base + dir * width;
  const half = PLAY.across / 2;
  return {
    play: part([playTriangle(ctx, base, 12, 1, dir, { fill: true })]),
    bar: part([line(p(bar, 12 - half), p(bar, 12 + half))]),
  };
}

/** Next track: play triangle stopped by a bar at its tip. Solid: triangle filled, the bar stays a line. */
export default defineIcon({
  id: 'skip-forward',
  tier: 'standard',
  tags: ['next', 'next track', 'media', 'music', 'audio', 'playback'],
  category: 'media',
  solid: true,
  parts: (ctx) => skipParts(ctx, 1),
});
