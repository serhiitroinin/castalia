import { defineIcon, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { is16, markedFile, onSheet, placeOnSheet } from './file-check.ts';

/**
 * Curly braces at full size (UI units, about (12, 12)): each 3.5 wide from nib to ends, 10 tall, the pair's
 * ends 4 apart; the nib a 1.5-deep point at mid height, corners `r.detail`.
 */
const B = { h: 5, w: 3.5, gap: 4, nib: 1.5 } as const;

/** One brace whose ends sit at x = `end`, opening toward `dir` (-1: "{", 1: "}"), centred on `c` at scale `f`. */
function brace(ctx: Ctx, c: Vec, f: number, end: number, dir: -1 | 1): Element {
  const { p } = onSheet(ctx, c, f);
  const r = ctx.r.detail;
  const nib = end + dir * B.w;
  const spine = end + dir * B.w * 0.55;
  return polyline([
    p(end, 12 - B.h),
    [...p(spine, 12 - B.h), r],
    [...p(spine, 12 - B.nib), r],
    p(nib, 12),
    [...p(spine, 12 + B.nib), r],
    [...p(spine, 12 + B.h), r],
    p(end, 12 + B.h),
  ]);
}

/** "{ }" centred on `c` at scale `f`; at 16px, where the pair has no room to stay apart, "{" alone. */
function braces(ctx: Ctx, c: Vec, f: number): Element[] {
  if (is16(ctx)) return [brace(ctx, c, f, 12 + B.w / 2, -1)];
  return [brace(ctx, c, f, 12 - B.gap / 2, -1), brace(ctx, c, f, 12 + B.gap / 2, 1)];
}

/**
 * File-css: the sheet with a "{ }" brace pair, a stylesheet's rule block, rather than the letters CSS,
 * which do not survive 16px; at 16 the pair cannot keep its gap and draws the opening brace alone. As
 * large as the room under the fold allows. No solid.
 */
export default defineIcon({
  id: 'file-css',
  tier: 'standard',
  tags: ['stylesheet', 'styles', 'code', 'web', 'document', 'braces'],
  category: 'files',
  parts: (ctx) => {
    const { c, f } = placeOnSheet(ctx, (q, g) => braces(ctx, q, g), { enough: 0.75, top: 9, left: 10 });
    return markedFile(ctx, braces(ctx, c, f), c);
  },
});
