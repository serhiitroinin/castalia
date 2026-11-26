import { defineIcon, part, polyline } from '@castalia/dsl';
import { turn } from './_motion.ts';
import { chevronPoints } from './chevron-right.ts';

/** `chevron-right` turned to point up. Motion: turns half over into `chevron-down`. No solid. */
export default defineIcon({
  id: 'chevron-up',
  tier: 'lean',
  glyph: true,
  tags: ['collapse', 'caret', 'dropdown', 'accordion', 'direction', 'upward'],
  category: 'arrows',
  parts: ({ p }) => ({
    chevron: part([polyline(chevronPoints('up').map(([x, y]) => p(x, y)))], { origin: p(12, 12) }),
  }),
  motion: { recipes: [turn('chevron', 180, 'state', 'to-down')] },
});
