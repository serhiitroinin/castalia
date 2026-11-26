import { defineIcon, line, part, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { STAR_C, starShape } from './star.ts';

/**
 * Star-off: the `star` crossed by the `off` slash (full diagonal, the line of `badge('off')`). The slash runs
 * over the star, which is cut back around it with the badge gap (`clearOf`, as bell-off): one cut at the
 * upper-left inner corner, one through the lower right, leaving two long pieces (top point and right arm;
 * left arm and both lower points). The highlight lies on the slash and is dropped. Solid: the star fills and
 * the slash is drawn over a heavy (2×) knock, as on bell-off.
 */
export default defineIcon({
  id: 'star-off',
  tier: 'standard',
  tags: ['unfavourite', 'unstar', 'rating', 'disabled', 'remove favourite', 'slash'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    // 16: the left arm's lower edge runs parallel to the slash; nudge the star 0.4 down and left (a quarter
    // pixel) so the solid's heavy knock keeps a full stroke clear of it.
    const nudge = stroke / s(1) > 2 ? -0.4 : 0;
    const sctx = { ...ctx, p: (x: number, y: number) => p(x + nudge, y - nudge) };
    const o = sctx.p(STAR_C[0], STAR_C[1]);
    if (solid) {
      return {
        star: part([starShape(sctx, { fill: true })], { origin: o }),
        off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]),
      };
    }
    return {
      star: part(clearOf(ctx, [starShape(sctx)] as Element[], [slash]), { origin: o }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
