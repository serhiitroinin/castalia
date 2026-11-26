import { defineIcon, part, polygon, type Ctx } from '@castalia/dsl';
import { PLAY } from './step-forward.ts';

/** step-forward's corner reach: soft but still pointed. */
const TIP_REACH = 2;

export interface FastForwardSize {
  /** Length of each triangle along the direction of play. */
  readonly along: number;
  /** How far the back triangle sits behind the front one (base to base). */
  readonly behind: number;
  /** Height of each triangle. */
  readonly across: number;
  /** Shift toward the tip: the bases carry the mass, so the pair is nudged right to sit on the optical centre. */
  readonly shift: number;
}

/** Full size: step-forward's play triangle (14 across) shortened to 10 along; the back one 6 behind, so 60% of it shows. */
export const FULL: FastForwardSize = { along: 10, behind: 6, across: PLAY.across, shift: 0.75 };

/**
 * Two soft play triangles, the front one overlapping the back one: the back triangle is drawn only up to
 * the front one's base, so the pair reads as one triangle running ahead of its echo. Solid: both filled;
 * the notches where the back edges meet the front base keep the two triangles apart.
 */
export function fastForwardParts({ p, s }: Ctx, size: FastForwardSize = FULL) {
  const { along: a, behind: d, across, shift } = size;
  const half = across / 2;
  const back = 12 - (a + d) / 2 + shift;
  const base = back + d;
  const tip = base + a;
  // Where the back triangle's edges meet the front one's base.
  const meet = half * (1 - d / a);
  return {
    back: part([
      polygon(
        [p(base, 12 - meet), [...p(back, 12 - half), s(TIP_REACH)], [...p(back, 12 + half), s(TIP_REACH)], p(base, 12 + meet)],
        { fill: true },
      ),
    ]),
    front: part([
      polygon(
        [
          [...p(base, 12 - half), s(TIP_REACH)],
          [...p(tip, 12), s(TIP_REACH)],
          [...p(base, 12 + half), s(TIP_REACH)],
        ],
        { fill: true },
      ),
    ]),
  };
}

/** Fast forward: a soft play triangle overlapping a second one behind it. Solid: both filled. */
export default defineIcon({
  id: 'fast-forward',
  tier: 'standard',
  tags: ['seek', 'skip', 'media', 'playback', 'video', 'audio', 'ahead'],
  category: 'media',
  solid: true,
  parts: (ctx) => fastForwardParts(ctx),
});
