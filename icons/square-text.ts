import { defineIcon, line, part } from '@castalia/dsl';
import { arrowBox } from './square-arrow-right.ts';

/**
 * Text rows (UI units, centrelines): two left-aligned lines 4.5 apart (a 16px stroke of air between them),
 * centred on the box, a full one and a short one like the end of a paragraph. Two lines rather than three
 * keep the box airy: three crowd it at 16 and outweigh the other boxed marks.
 */
const ROWS = [9.75, 14.25] as const;
const X0 = 7.5;
const X1 = 16.5;
const SHORT = 12.5;

/** Square-text: square.ts's box (3–21, reach 5) holding a short paragraph. No solid. */
export default defineIcon({
  id: 'square-text',
  tier: 'lean',
  tags: ['text', 'paragraph', 'note', 'content', 'block', 'square'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p } = ctx;
    return {
      box: arrowBox(ctx),
      text: part(
        ROWS.map((y, i) => line(p(X0, y), p(i === ROWS.length - 1 ? SHORT : X1, y))),
        { origin: p(12, 12) },
      ),
    };
  },
});
