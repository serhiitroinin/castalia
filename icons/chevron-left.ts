import { defineIcon, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { chevronPoints } from './chevron-right.ts';

/** `chevron-right` mirrored. A direction glyph: no solid. */
export default defineIcon({
  id: 'chevron-left',
  tier: 'lean',
  glyph: true,
  tags: ['back', 'previous', 'caret', 'navigation', 'direction'],
  category: 'arrows',
  parts: ({ p }) => ({
    chevron: part([polyline(chevronPoints('left').map(([x, y]) => p(x, y)))]),
  }),
  motion: { recipes: [nudge('chevron', [-1, 0])] },
});
