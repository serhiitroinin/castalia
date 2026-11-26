import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { knockIf, markedClipboard, strokeK } from './clipboard-check.ts';

/**
 * Rows on the board, a stroke of ink clear of the clip, the floor and each other: three at 24 (y 11, 14.5,
 * 18), two at 20 and 16 (y 12.25, 16.75), centred on the board's free area.
 */
export const rowYs = (ctx: Ctx): number[] => (strokeK(ctx) > 1.6 ? [12.25, 16.75] : [11, 14.5, 18]);

/** Text lines (file.ts's left margin of 8): full, full, short at 24; full, short below. */
export function boardText(ctx: Ctx): Element[] {
  const { p } = ctx;
  const k = strokeK(ctx);
  const ys = rowYs(ctx);
  const [l, full, short] = k > 2 ? [8.625, 15.375, 12.375] : k > 1.6 ? [8, 16, 12.5] : [8, 16, 13];
  return ys.map((y, i) => line(p(l, y), p(i === ys.length - 1 ? short : full, y), knockIf(ctx)));
}

/** Clipboard-text: the clipboard with text lines below the clip, the last one short. No solid. */
export default defineIcon({
  id: 'clipboard-text',
  tier: 'standard',
  tags: ['notes', 'document', 'report', 'content', 'paste', 'lines'],
  category: 'files',
  parts: (ctx) => markedClipboard(ctx, boardText(ctx)),
});
