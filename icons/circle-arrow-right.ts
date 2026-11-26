import { circle, defineIcon, part, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';
import { WING_SHARE } from './circle-arrow-up-right.ts';

/**
 * Half the length of a straight arrow inside the ring, for stroke `k` (UI units): 4.25 at 16px, 5 at 24px,
 * so both ends clear circle-plus's ring by at least a stroke. Longer than the diagonal ring arrow's run,
 * which spends its length on the diagonal.
 */
export const straightRun = (k: number): number => Math.min(5, 4.25 + (2.25 - k));

/**
 * The circle-arrow drawing: circle-plus's ring with a centred arrow-right (shaft, 0.5 overrun, head at the
 * diagonal ring arrows' wing share) pointing along `dir`. Solid: filled disc, arrow cut out.
 */
export function ringArrow(ctx: Ctx, dir: readonly [number, number]) {
  const { p, s, hw, stroke } = ctx;
  const r = straightRun(stroke / s(1));
  const arrow = arrowBetween({ p }, [12 - dir[0] * r, 12 - dir[1] * r], [12 + dir[0] * r, 12 + dir[1] * r], WING_SHARE * r);
  return {
    ring: part([circle(p(12, 12), s(10) - hw, { fill: true })]),
    arrow: part(arrow.map((el) => ({ ...el, options: { ...el.options, knock: true } }))),
  };
}

/** Ring of `circle-plus` holding a centred arrow-right, 10 long (8.5 at 16px). Solid: filled disc, arrow cut out. */
export default defineIcon({
  id: 'circle-arrow-right',
  tier: 'lean',
  tags: ['next', 'forward', 'go', 'continue', 'right', 'circle'],
  category: 'arrows',
  solid: true,
  parts: (ctx) => ringArrow(ctx, [1, 0]),
  motion: { recipes: [nudge('arrow', [1, 0])] },
});
