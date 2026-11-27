import { defineIcon, line, part } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';

/**
 * Line-height (UI units, centrelines): two text rows at y 8 and 16 from 10.75 to 20.75, and to their
 * left a vertical double arrow at x 6 from 3.25 to 20.75 (arrow-up's head at wings 2.25), whose heads sit
 * above and below the rows, measuring the leading.
 */
const ROWS = { ys: [8, 16], x0: 10.75, x1: 20.75 } as const;
const ARROW = { x: 6, from: 3.25, to: 20.75, wing: 2.25 } as const;

/** Line-height: two text rows beside a vertical two-headed arrow (leading). A glyph: no solid. */
export default defineIcon({
  id: 'leading',
  tier: 'standard',
  glyph: true,
  tags: ['leading', 'line spacing', 'paragraph', 'typography', 'text', 'vertical spacing'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p } = ctx;
    const mid = (ARROW.from + ARROW.to) / 2;
    const [, up] = arrowBetween(ctx, [ARROW.x, mid], [ARROW.x, ARROW.from], ARROW.wing);
    const [, down] = arrowBetween(ctx, [ARROW.x, mid], [ARROW.x, ARROW.to], ARROW.wing);
    return {
      arrow: part([line(p(ARROW.x, ARROW.from + 0.5), p(ARROW.x, ARROW.to - 0.5)), up!, down!]),
      lines: part(ROWS.ys.map((y) => line(p(ROWS.x0, y), p(ROWS.x1, y)))),
    };
  },
});
