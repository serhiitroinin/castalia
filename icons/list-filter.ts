import { defineIcon, line, part } from '@castalia/dsl';
import { ROWS } from './_rows.ts';

/** Row lengths, top to bottom (UI units), each centred on x 12: the funnel narrows 7 per row (the row pitch). */
const WIDTHS = [17.5, 10.5, 3.5] as const;

/**
 * List-filter: the list family's three rows (7 apart), centred and shortening by 7 a row down to a stub, so the
 * stack reads as a funnel. A glyph: no solid.
 */
export default defineIcon({
  id: 'list-filter',
  tier: 'lean',
  glyph: true,
  tags: ['filter list', 'sort', 'narrow', 'refine', 'list', 'funnel'],
  category: 'text-editing',
  parts: ({ p }) => ({
    rows: part(ROWS.ys.map((y, i) => line(p(12 - WIDTHS[i]! / 2, y), p(12 + WIDTHS[i]! / 2, y)))),
  }),
});
