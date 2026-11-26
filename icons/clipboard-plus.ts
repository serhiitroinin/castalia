import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { knockIf, MARK_C, markArmFor, markedClipboard } from './clipboard-check.ts';

/** circle-plus's mark at the board's arm, centred on the board (`minus` keeps only the bar). */
export function boardPlus(ctx: Ctx, minus = false): Element[] {
  const { p } = ctx;
  const a = markArmFor(ctx);
  const [x, y] = MARK_C;
  const h = line(p(x - a, y), p(x + a, y), knockIf(ctx));
  return minus ? [h] : [h, line(p(x, y - a), p(x, y + a), knockIf(ctx))];
}

/**
 * Clipboard-plus: the clipboard with circle-plus's mark centred on the board (arms 3.75 / 3.15 / 2.25 at
 * 24 / 20 / 16, a stroke clear of the clip and the floor). Solid: filled clipboard, plus cut out.
 */
export default defineIcon({
  id: 'clipboard-plus',
  tier: 'standard',
  tags: ['add', 'new', 'create', 'paste', 'report', 'plus'],
  category: 'files',
  solid: true,
  parts: (ctx) => markedClipboard(ctx, boardPlus(ctx)),
});
