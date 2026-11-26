import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { arrowBox } from './square-arrow-right.ts';

/**
 * The diagonal square-arrows (down-left, down-right, up-left): square-check's box crossed corner to corner
 * by a long thin arrow with a small head, so it reads as a direction and not as a window shrinking into a
 * corner (the ring arrow's long L head did). Tip and tail sit `run` from the centre on each axis, a full
 * stroke clear of the box's rounded corners; the head's arms are a third of the shaft.
 */
const boxRun = (k: number) => {
  const run = k > 2 ? 4 : k > 1.6 ? 5 : 5.5;
  return { run, wing: run * 0.5 };
};

export function boxedLongDiagonal(ctx: Ctx, [dx, dy]: readonly [1 | -1, 1 | -1]) {
  const { run, wing } = boxRun(ctx.stroke / ctx.s(1));
  return {
    box: arrowBox(ctx),
    arrow: part(arrowBetween(ctx, [12 - dx * run, 12 - dy * run], [12 + dx * run, 12 + dy * run], wing)),
  };
}

/** square-check's box crossed by a long arrow, head down and to the right. A direction mark: no solid. */
export default defineIcon({
  id: 'square-arrow-down-right',
  tier: 'standard',
  tags: ['diagonal', 'southeast', 'down', 'right', 'square', 'button'],
  category: 'arrows',
  parts: (ctx) => boxedLongDiagonal(ctx, [1, 1]),
});
