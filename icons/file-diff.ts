import { defineIcon, line, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { is16, knocked, markedFile, placeOnSheet, strokeK } from './file-check.ts';

/** Full-size mark (UI units): arms 3.5, the plus's centre 7.5 above the minus. */
const ARM = 3.5;
const STEP = 7.5;

/**
 * circle-plus's plus over its minus, centred on `c` at scale `f`. The step between them never closes
 * below a stroke of counter between the plus's foot and the minus (16).
 */
function diff(ctx: Ctx, c: Vec, f: number): Element[] {
  const a = ARM * f;
  const step = Math.max(STEP * f, a + 2 * strokeK(ctx) + 0.25);
  return plusMinus(ctx, [c[0], c[1] - step / 2], a, step);
}

/** A plus (arms `a`) centred on `q` and a minus of the same arms `step` below it. */
function plusMinus({ p }: Ctx, [x, y]: Vec, a: number, step: number): Element[] {
  return [line(p(x - a, y), p(x + a, y)), line(p(x, y - a), p(x, y + a)), line(p(x - a, y + step), p(x + a, y + step))];
}

/**
 * File-diff: the sheet with a plus stacked over a minus (added and removed lines), circle-plus's mark at
 * arms 3.5, shrunk to the room under the fold. Solid: the filled sheet with the marks cut out.
 */
export default defineIcon({
  id: 'file-diff',
  tier: 'standard',
  tags: ['document', 'compare', 'changes', 'patch', 'version', 'revision'],
  category: 'files',
  solid: true,
  parts: (ctx) => {
    if (is16(ctx)) {
      // The fit leaves the plus a blot at 16; drawn to the room instead: arms 2, plus at 11, minus at 16.75
      // (a stroke clear of the floor).
      return markedFile(ctx, knocked(ctx, plusMinus(ctx, [12, 11], 2, 5.75)), [12, 14]);
    }
    const { c, f } = placeOnSheet(ctx, (q, g) => diff(ctx, q, g), { lo: 0.4, enough: 0.75, top: 9, left: 10 });
    return markedFile(ctx, knocked(ctx, diff(ctx, c, f)), c);
  },
});
