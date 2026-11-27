import { circle, defineIcon, part } from '@castalia/dsl';

/** Ink radius of the small ring: a little over half of circle's 10. */
const SMALL = 5.75;

/** circle's ring drawn smaller and centred (a bullet, a small node). No solid. */
export default defineIcon({
  id: 'circle-small',
  tier: 'lean',
  tags: ['shape', 'bullet', 'dot', 'small', 'round', 'genderless'],
  category: 'shapes',
  parts: ({ p, s, hw }) => ({ ring: part([circle(p(12, 12), s(SMALL) - hw)]) }),
});
