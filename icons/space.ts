import { defineIcon, part, polyline } from '@castalia/dsl';

/**
 * Space: the visible-space mark ␣, an open tray (UI units, centrelines): a floor 3.25–20.75 at y 14.5 and two
 * short walls up to 8.25, the corners at reach 2 (the set's soft joint). Set a little high so the heavy floor
 * centres optically. A glyph: no solid.
 */
export default defineIcon({
  id: 'space',
  tier: 'standard',
  glyph: true,
  tags: ['spacebar', 'whitespace', 'blank', 'gap', 'keyboard', 'key'],
  category: 'text-editing',
  parts: ({ p, s }) => ({
    mark: part([polyline([p(3.25, 8.25), [...p(3.25, 14.5), s(2)], [...p(20.75, 14.5), s(2)], p(20.75, 8.25)])]),
  }),
});
