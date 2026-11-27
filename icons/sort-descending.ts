import { defineIcon, line, part } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { LIST } from './list.ts';

/** The down arrow's axis and its head's wings: arrow-down's head cut to 3.5 so it keeps a gap to the bars. */
const ARROW_X = 6;
const WING = 3.5;

/** Bars start here and shorten by 2.75 a row, top to bottom: 8.25, 5.5, 2.75 (UI units). */
const BAR_X = 13;
const BAR_LENGTHS = [8.25, 5.5, 2.75] as const;

/**
 * Sort-descending: arrow-down's arrow (arrowBetween, tip at 20) down the left beside list's three rows
 * (y 5 / 12 / 19), which shorten from the top, so the largest leads. A glyph: no solid.
 */
export default defineIcon({
  id: 'sort-descending',
  tier: 'standard',
  glyph: true,
  tags: ['sort', 'descending', 'order', 'arrange', 'largest first', 'z to a'],
  category: 'actions',
  parts: (ctx) => ({
    arrow: part(arrowBetween(ctx, [ARROW_X, 4], [ARROW_X, 20], WING)),
    bars: part(LIST.ys.map((y, i) => line(ctx.p(BAR_X, y), ctx.p(BAR_X + BAR_LENGTHS[i]!, y)))),
  }),
});
