import { defineIcon, part, roundedRect, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { circledDiagonal } from './circle-arrow-down-right.ts';
import { arrowBetween } from './arrow-up.ts';
import { straightRun } from './circle-arrow-right.ts';
import { WING_SHARE } from './circle-arrow-up-right.ts';

/** square-check's box: squircle square 3–21 (reach 5). Fills for the solid; outline otherwise. */
export const arrowBox = ({ p, s, r }: Ctx) => part([roundedRect(...p(3, 3), s(18), s(18), r.outer, { fill: true })]);

/**
 * The square-arrow drawing: circle-arrow-right's centred arrow inside square-check's box. The head is the
 * circle arrow's (wing WING_SHARE × its run); the shaft runs longer, 12 end to end at 20/24, because the box
 * has more room than the ring. 16px keeps the ring arrow's run (4.25) so the ends clear the box by a full stroke.
 * Solid: filled box, arrow cut out.
 */
export function boxedArrow(ctx: Ctx, dir: readonly [number, number]) {
  const k = ctx.stroke / ctx.s(1);
  const r = k > 2 ? straightRun(k) : 6;
  const wing = WING_SHARE * straightRun(k);
  const arrow = arrowBetween(ctx, [12 - dir[0] * r, 12 - dir[1] * r], [12 + dir[0] * r, 12 + dir[1] * r], wing);
  return { box: arrowBox(ctx), arrow: part(arrow.map((el) => ({ ...el, options: { ...el.options, knock: true } }))) };
}

/** The diagonal pair's drawing: circle-arrow-down-right's arrow inside square-check's box. No solid. */
export const boxedDiagonal = (ctx: Ctx, dir: readonly [1 | -1, 1 | -1]) => ({
  box: arrowBox(ctx),
  arrow: circledDiagonal(ctx, dir).arrow,
});

/** square-check's box holding circle-arrow-right's arrow, pointing right. Solid: filled box, arrow cut out. */
export default defineIcon({
  id: 'square-arrow-right',
  tier: 'lean',
  tags: ['next', 'forward', 'right', 'square', 'button', 'east'],
  category: 'arrows',
  solid: true,
  parts: (ctx) => boxedArrow(ctx, [1, 0]),
  motion: { recipes: [nudge('arrow', [1, 0])] },
});
