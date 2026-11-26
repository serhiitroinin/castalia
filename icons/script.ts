import { defineIcon, line, part, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { chevronArm, chevronPoints } from './chevron-right.ts';
import { bottomRollY, roll, SCROLL, sheetSides, strokeK } from './scroll.ts';

/**
 * Scroll's drawing mirrored left to right (UI units): the same two 14 × 4.5 rolls and 10-wide sheet, but the
 * top roll sticks out to the right and the bottom roll to the left, which leaves the bottom-right corner,
 * where the code goes, to the sheet's side and the bottom roll's end.
 */
function mirroredScroll(ctx: Ctx): Element[] {
  const { p } = ctx;
  const { top, rollH, l, r, rollW } = SCROLL;
  const m = (x: number): number => 24 - x;
  return [
    roll(ctx, m(l + rollW), top),
    roll(ctx, m(r), bottomRollY),
    ...sheetSides.map((x) => line(p(m(x), top + rollH), p(m(x), bottomRollY))),
  ];
}

/** Centre of the code brackets (UI units): bottom right, as a corner modifier. */
export const SCRIPT_CODE_C: Vec = [18, 19];

/**
 * Code brackets `< >`: two of chevron-right's chevrons at scale 0.45 (folder-code's pair, smaller), pointing
 * out, their open ends a stroke of ink apart (plus a quarter for snapping), centred on `c`.
 */
function codeBrackets(ctx: Ctx, c: Vec = SCRIPT_CODE_C, f = 0.45): Element[] {
  const { p } = ctx;
  const a = chevronArm * f;
  const d = (a + 2 * strokeK(ctx) + 0.25) / 2;
  return (['left', 'right'] as const).map((dir) =>
    polyline(chevronPoints(dir, f, [c[0] + (dir === 'left' ? -d : d), c[1]], 0).map(([x, y]) => p(x, y))),
  );
}

/**
 * Script: scroll (both rolls at full size, mirrored) with code brackets `< >` bottom right, the scroll cut back
 * around them by the badge gap (a stroke at 16), as file-search cuts the page round its magnifier. Code on a
 * scroll, not a terminal prompt; scroll itself carries plain text lines. No solid.
 */
export default defineIcon({
  id: 'script',
  tier: 'standard',
  tags: ['code', 'programming', 'automation', 'macro', 'source', 'scroll'],
  category: 'files',
  parts: (ctx) => {
    const code = codeBrackets(ctx);
    const gap = Math.max(ctx.grid.badge.gap, ctx.stroke);
    return {
      scroll: part(clearOf(ctx, mirroredScroll(ctx), code, gap), { origin: ctx.p(12, 12) }),
      code: part(code, { origin: ctx.p(...SCRIPT_CODE_C) }),
    };
  },
});
