import { defineIcon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { chevrons } from './code.ts';
import { FILE_MARK_C, is16, knocked, markedFile, placeOnSheet, sheetGap } from './file-check.ts';

/** Air between the chevrons' open ends: a pixel at 16, where the page leaves little room, else the default. */
const air = (ctx: Ctx): number | undefined => (is16(ctx) ? 1.5 : undefined);

/** code's `< >` centred on `c` at chevron scale `k`, the pair set tight (open ends `air` apart). */
const pair = (ctx: Ctx, c: Vec, k: number): Element[] => chevrons(ctx, k, c, 0, air(ctx));

/**
 * At 16 a full stroke of air to the sheet leaves the pair a blot (2.5 tall), so as file-digit's 16 drawing
 * it keeps only a pixel (1.5) clear of the outline and fold: the largest scale, centres from the mark
 * centre up to y 12.5, nearest first.
 */
function place16(ctx: Ctx): { c: Vec; f: number } {
  let best = { c: FILE_MARK_C, f: 0.3 };
  for (let y = FILE_MARK_C[1]; y >= 12.5; y -= 0.25) {
    for (let f = 1; f > best.f; f -= 0.025) {
      if (sheetGap(ctx, pair(ctx, [12, y], f)) >= 1.5) {
        best = { c: [12, y], f };
        break;
      }
    }
  }
  return best;
}

/**
 * File-code: file.ts's sheet with code's `< >` under the fold, as large as the room allows (placed as
 * file-css's braces, up to chevron-right's own size; at 16 see `place16`). Solid: the filled sheet with the pair cut out.
 */
export default defineIcon({
  id: 'file-code',
  tier: 'standard',
  tags: ['document', 'source', 'script', 'developer', 'programming', 'code'],
  category: 'dev',
  solid: true,
  parts: (ctx) => {
    const { c, f } = is16(ctx) ? place16(ctx) : placeOnSheet(ctx, (q, g) => pair(ctx, q, g), { enough: 0.9, top: 11, left: 11 });
    return markedFile(ctx, knocked(ctx, pair(ctx, c, f)), c);
  },
});
