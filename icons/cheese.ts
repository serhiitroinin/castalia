import { circle, defineIcon, part, polygon } from '@castalia/dsl';
import { is16 } from './server.ts';

/**
 * Cheese: a wedge side on, its top sloping up from a short left end to the tall right end, with a round hole in
 * the right half and a second, smaller one low on the left from 24px (at 16 the big hole shrinks to keep its
 * gaps). No solid.
 */
export default defineIcon({
  id: 'cheese',
  tier: 'standard',
  tags: ['swiss', 'cheddar', 'dairy', 'wedge', 'holes', 'food'],
  category: 'food',
  parts: (ctx) => {
    const { p, s } = ctx;
    const small = is16(ctx);
    return {
      wedge: part([
        polygon([[...p(3, 11.5), s(1.2)], [...p(21, 4.5), s(1.2)], [...p(21, 19.75), s(2)], [...p(3, 19.75), s(2)]]),
      ]),
      holes: part([
        circle(p(15, small ? 13.25 : 12.75), s(small ? 1.25 : 1.75)),
        circle(p(8.5, 15.75), s(1), { min: 24 }),
      ]),
    };
  },
});
