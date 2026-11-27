import { defineIcon, line, part } from '@castalia/dsl';
import { TEXT } from './align-left.ts';

/** First-line indent and the last line's end (UI units): an indent of 5 (one row pitch), a last line of 11. */
const INDENT = 5;
const LAST = 11;

/**
 * Paragraph: a block of align-left's four text rows (5 apart, x 3.25–20.75), the first indented by 5 and the
 * last ending short at 14.25, the shape of a set paragraph. A glyph: no solid.
 */
export default defineIcon({
  id: 'paragraph',
  tier: 'standard',
  glyph: true,
  tags: ['text block', 'body text', 'prose', 'indent', 'text', 'content'],
  category: 'text-editing',
  parts: ({ p }) => {
    const { x0, x1, ys } = TEXT;
    const span = (i: number): [number, number] => (i === 0 ? [x0 + INDENT, x1] : i === ys.length - 1 ? [x0, x0 + LAST] : [x0, x1]);
    return { lines: part(ys.map((y, i) => line(p(span(i)[0], y), p(span(i)[1], y)))) };
  },
});
