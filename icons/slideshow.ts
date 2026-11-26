import { defineIcon, line, part, roundedRect, type Ctx } from '@castalia/dsl';
import { playTriangle } from './play.ts';
import { PLAY } from './step-forward.ts';

/** The presentation screen: landscape squircle, centreline 2.75–21.25 × 3–17 (reach 4.5), on two splayed legs. */
export const BOARD = { l: 2.75, r: 21.25, t: 3, b: 17, reach: 4.5 } as const;
/** Legs leave the board's floor 3 either side of centre and land 5 out on the live area's floor. */
const LEGS = { top: 3, foot: 5, y: 21 } as const;

/**
 * Slideshow: a presentation screen on an easel with the family's soft play triangle in it (0.5 scale at 20
 * and up, 0.4 at 16 so it keeps a stroke clear of the board), centroid a quarter right of centre. No solid.
 */
export default defineIcon({
  id: 'slideshow',
  tier: 'standard',
  tags: ['presentation', 'slides', 'present', 'play', 'gallery', 'deck'],
  category: 'media',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const { l, r, t, b, reach } = BOARD;
    const k = stroke / s(1) > 2 ? 0.4 : 0.5;
    const cy = (t + b) / 2;
    return {
      board: part([roundedRect(...p(l, t), s(r - l), s(b - t), s(reach))]),
      legs: part([
        line(p(12 - LEGS.top, b), p(12 - LEGS.foot, LEGS.y)),
        line(p(12 + LEGS.top, b), p(12 + LEGS.foot, LEGS.y)),
      ]),
      play: part([playTriangle(ctx, 12.25 - (PLAY.along * k) / 3, cy, k)], { origin: p(12, cy) }),
    };
  },
});
