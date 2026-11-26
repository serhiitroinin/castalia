import { defineIcon } from '@castalia/dsl';
import { menuDotParts } from './dots.ts';

/** Dots-vertical (kebab): dots.ts's three discs stood up in a column through the centre. Glyph, no solid. */
export default defineIcon({
  id: 'dots-vertical',
  tier: 'lean',
  glyph: true,
  tags: ['more', 'kebab', 'ellipsis', 'menu', 'options', 'overflow'],
  category: 'navigation',
  parts: (ctx) => menuDotParts(ctx, true),
});
