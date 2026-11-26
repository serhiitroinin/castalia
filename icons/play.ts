import { defineIcon, part, polygon, type Ctx, type ElementOptions } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { PLAY } from './step-forward.ts';

/** step-forward's corner reach: soft but still pointed at 16px. */
const TIP_REACH = 2;

/**
 * The family's soft play triangle (step-forward's PLAY, 11 along × 14 across, reach 2) scaled by `k`, its
 * base at x `base` and centred on y `cy`. `dir` 1 points right, -1 left. Shared by play-pause, playlist and
 * skip-forward / skip-back so every play mark in the set has the same proportions and corners.
 */
export function playTriangle({ p, s }: Ctx, base: number, cy: number, k = 1, dir: 1 | -1 = 1, options: ElementOptions = {}) {
  const along = PLAY.along * k;
  const half = (PLAY.across * k) / 2;
  return polygon(
    [
      [...p(base, cy - half), s(TIP_REACH)],
      [...p(base + dir * along, cy), s(TIP_REACH)],
      [...p(base, cy + half), s(TIP_REACH)],
    ],
    options,
  );
}

/** Standalone scale: the triangle grows to 16 across (ink 17.5), the media control's full height. */
export const PLAY_K = 16 / PLAY.across;

/**
 * Play: the soft play triangle on its own, 16 across, its centroid 0.25 left of centre: the rounded tip
 * sheds ink, so this puts the drawn ink's centre on the canvas centre. Solid: filled. Motion: a small pop when it toggles.
 */
export default defineIcon({
  id: 'play',
  tier: 'standard',
  tags: ['start', 'resume', 'media', 'video', 'audio', 'music'],
  category: 'media',
  solid: true,
  parts: (ctx) => {
    const base = 11.75 - (PLAY.along * PLAY_K) / 3;
    return { play: part([playTriangle(ctx, base, 12, PLAY_K, 1, { fill: true })], { origin: ctx.p(12, 12) }) };
  },
  motion: { recipes: [pop(['play'], 'state', 'press')] },
});
