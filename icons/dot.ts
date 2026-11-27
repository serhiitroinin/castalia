import { defineIcon, dot } from '@castalia/dsl';

/**
 * A single filled dot, centred: radius 4 (8 across), circle-dot's centre dot, so it reads as a deliberate mark
 * at 16px and not a speck. A bare glyph: no solid.
 */
export const DOT_R = 4;

export default defineIcon({
  id: 'dot',
  tier: 'lean',
  glyph: true,
  tags: ['point', 'period', 'bullet', 'middot', 'full stop', 'circle'],
  category: 'shapes',
  parts: ({ p, s }) => ({ dot: dot(p(12, 12), s(DOT_R)) }),
});
