import { defineIcon, part } from '@castalia/dsl';
import { scriptGlyph } from './type.ts';

/** Subscript: type.ts's T on the left (4–20) with a small 2 dropped to the baseline on the right. A glyph: no solid. */
export default defineIcon({
  id: 'subscript',
  tier: 'lean',
  glyph: true,
  tags: ['sub', 'index', 'formula', 'chemistry', 'text', 'format'],
  category: 'text-editing',
  parts: (ctx) => {
    const { letter, mark } = scriptGlyph(ctx, 'sub', 4, 20);
    return { letter: part(letter), mark: part(mark) };
  },
});
