import { defineIcon, elementGeometry, geometry as G, part, type Ctx, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { boardText } from './clipboard-text.ts';
import { CLOCK_C, badgedClipboard } from './clipboard-clock.ts';
import { badgeCheck } from './file-check.ts';

/**
 * clipboard-text's rows cut back from the badge; a row left shorter than three units is dropped instead
 * (at 16 the short last row would be a stub beside the check, so one full row remains).
 */
function rows(ctx: Ctx, glyph: readonly Element[]): Element[] {
  const length = (el: Element): number => elementGeometry(el, ctx.grid).reduce((sum, sp) => sum + G.subpathLength(sp), 0);
  return clearOf(ctx, boardText(ctx), glyph).filter((el) => length(el) >= ctx.s(3));
}

/**
 * Assignment-turned-in: clipboard-text's board (text rows below the clip) with file-check's corner check
 * badge at clipboard-clock's corner, board, clip and rows cut back around it with the badge gap. Unlike
 * clipboard-check (a large check centred on a blank board) the work is shown and the check is a stamp
 * on it: handed in, accepted. No solid.
 */
export default defineIcon({
  id: 'assignment-turned-in',
  tier: 'standard',
  tags: ['assignment', 'submitted', 'handed in', 'approved', 'homework', 'complete'],
  category: 'text-editing',
  parts: (ctx) => {
    const glyph = [badgeCheck(ctx, CLOCK_C)];
    return { ...badgedClipboard(ctx, glyph), lines: part(rows(ctx, glyph)) };
  },
});
