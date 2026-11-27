import { defineIcon, part, path, transformPath } from '@castalia/dsl';
import { BALL_C, ballR, ballRing, facingSeamsD, strokeK } from './ball-tennis.ts';

/** The seams turn this far (degrees, clockwise) about the centre, as the tennis ball's. */
const TILT = 45;

/**
 * Basketball: the shared ball ring crossed by two seams through the centre, plus the two side seams, shallow arcs
 * near the edges bowing in toward the cross (shallower than the tennis ball's so a stroke of air stays either side
 * of each), the whole seam set turned 45° so the cross reads as an X. No solid.
 */
export default defineIcon({
  id: 'basketball',
  tier: 'rich',
  tags: ['basketball', 'ball', 'sport', 'hoop', 'nba', 'game'],
  category: 'sports',
  parts: (ctx) => {
    const { s } = ctx;
    const R = ballR(ctx);
    const [cx, cy] = BALL_C;
    const bow = strokeK(ctx) > 2 ? 1.75 : 2;
    return {
      ball: part([
        ballRing(ctx),
        path(
          transformPath(`M${cx} ${cy - R}L${cx} ${cy + R}M${cx - R} ${cy}L${cx + R} ${cy}`, {
            scale: s(1),
            rotate: TILT,
            about: BALL_C,
          }),
        ),
        path(facingSeamsD(ctx, R, 44, bow, TILT)),
      ]),
    };
  },
});
