import { defineIcon, part, polyline } from '@castalia/dsl';
import { turn } from './_motion.ts';
import { chevronPoints } from './chevron-right.ts';

/** `chevron-right` turned to point down. Motion: turns half over into `chevron-up`. No solid. */
export default defineIcon({
  id: 'chevron-down',
  tier: 'lean',
  glyph: true,
  tags: ['expand', 'caret', 'dropdown', 'accordion', 'direction', 'downward'],
  category: 'arrows',
  parts: ({ p }) => ({
    chevron: part([polyline(chevronPoints('down').map(([x, y]) => p(x, y)))], { origin: p(12, 12) }),
  }),
  motion: { recipes: [turn('chevron', 180, 'state', 'to-up')] },
});
