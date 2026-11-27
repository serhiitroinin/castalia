import { defineIcon, line, part } from '@castalia/dsl';
import { TEXT } from './align-left.ts';

/**
 * Text: a paragraph on align-left's four rows (y 4.5 / 9.5 / 14.5 / 19.5, x 3.25–20.75): three full rows and
 * a short last one (align-left's 10), the way a block of running text ends. A glyph: no solid.
 */
export default defineIcon({
  id: 'text',
  tier: 'standard',
  glyph: true,
  tags: ['paragraph', 'body text', 'content', 'copy', 'writing', 'plain text'],
  category: 'text-editing',
  parts: ({ p }) => ({
    lines: part(TEXT.ys.map((y, i) => line(p(TEXT.x0, y), p(i === TEXT.ys.length - 1 ? TEXT.x0 + TEXT.short : TEXT.x1, y)))),
  }),
});
