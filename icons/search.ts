import { defineIcon, lens } from '@castalia/dsl';

/** Magnifier: overshooting lens + 45° handle (the handle/rim junction is a gap site). */
export default defineIcon({
  id: 'search',
  tier: 'lean',
  tags: ['find', 'magnifier', 'lookup', 'zoom'],
  category: 'actions',
  parts: ({ p, s }) => ({
    lens: lens(p(10.5, 10.5), s(6.75), { handle: s(7.25) }),
  }),
});
