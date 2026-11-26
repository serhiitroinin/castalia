import { defineIcon, line } from '@castalia/dsl';
import { markedClipboard, knockIf, MARK_C, markArmFor } from './clipboard-check.ts';
import { markArm } from './circle-plus.ts';

/**
 * Clipboard-x: the clipboard with circle-x's x (half-run 0.75 of the arm, octagon-x's proportion) centred on
 * the board, held to the board's room at 16. Solid: filled clipboard, x cut out.
 */
export default defineIcon({
  id: 'clipboard-x',
  tier: 'standard',
  tags: ['cancel', 'rejected', 'failed', 'remove', 'paste', 'clear'],
  category: 'files',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    const D = Math.min(markArm * 0.75, markArmFor(ctx));
    const [x, y] = MARK_C;
    const o = knockIf(ctx);
    return markedClipboard(ctx, [line(p(x - D, y - D), p(x + D, y + D), o), line(p(x + D, y - D), p(x - D, y + D), o)]);
  },
});
