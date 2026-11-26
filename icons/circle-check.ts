import { defineIcon, part, polyline } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { scaledCheck } from './check.ts';
import { ringMedia } from './circle-play.ts';

/**
 * circle-play's ring holding square-check's check, scaled 0.55 (0.5 at 16px so its tip clears the ring by a
 * stroke), heel at reach 1.2. Solid: filled disc, check cut out. Motion: the check pops in, as on square-check.
 */
export default defineIcon({
  id: 'circle-check',
  tier: 'lean',
  tags: ['success', 'done', 'complete', 'verified', 'approved', 'ok'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const [a, b, c] = scaledCheck(stroke / s(1) > 2 ? 0.5 : 0.55);
    const { ring, mark } = ringMedia(ctx, [polyline([p(...a!), [...p(...b!), s(1.2)], p(...c!)])]);
    return { ring, check: mark };
  },
  motion: { recipes: [pop(['check'], 'state', 'check')] },
});
