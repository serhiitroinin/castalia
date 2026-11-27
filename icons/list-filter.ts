import { defineIcon, line, part } from '@castalia/dsl';
import { TEXT } from './align-left.ts';

/** Rows sit half a unit low: the wide top row carries the ink, so this centres it. */
const DROP = 0.5;

/** Row lengths, top to bottom (UI units), each centred on x 12: the funnel narrows 5 per row. */
const WIDTHS = [17.5, 12.5, 7.5, 2.5] as const;

/**
 * List-filter: align-left's four text rows (5 apart), centred and shortening by 5 a row down to a stub, so the
 * stack reads as a funnel. A glyph: no solid.
 */
export default defineIcon({
  id: 'list-filter',
  tier: 'lean',
  glyph: true,
  tags: ['filter list', 'sort', 'narrow', 'refine', 'list', 'funnel'],
  category: 'text-editing',
  parts: ({ p }) => ({
    rows: part(TEXT.ys.map((y, i) => line(p(12 - WIDTHS[i]! / 2, y + DROP), p(12 + WIDTHS[i]! / 2, y + DROP)))),
  }),
});
