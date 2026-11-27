import { defineIcon, dot, line, part, roundedRect } from '@castalia/dsl';
import { strokeK } from './home.ts';

/**
 * The train from the front (UI units, centrelines), subway's cab grown to fill the canvas: a cab (x `l`–`r`, `t`–`b`)
 * with a rounded nose (top reach 5), the windscreen's lower edge along `screen`, two headlights at `lights`, a coupler
 * stub under the middle, and two legs splaying down to the rails at the floor.
 */
export const TRAIN_FRONT = { l: 5, r: 19, t: 2.75, b: 17.5, screen: 9.75, lights: 13.75, inset: 3, floor: 21.25, splay: 1.75 } as const;

/**
 * Train-front: a train head on: a tall cab with a rounded nose, a windscreen line, two headlights, a coupler and two
 * legs to the rails. Subway's construction without the tunnel; the rounded nose and the rails set it apart from
 * bus-front. No solid.
 */
export default defineIcon({
  id: 'train-front',
  tier: 'rich',
  tags: ['train', 'railway', 'rail', 'metro', 'locomotive', 'transit'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { l, r, t, b, screen, lights, inset, floor, splay } = TRAIN_FRONT;
    const ly = k > 2 ? 13.75 : lights;
    return {
      train: part([
        roundedRect(...p(l, t), s(r - l), s(b - t), [s(5), s(5), s(1.5), s(1.5)]),
        line(p(l, screen), p(r, screen)),
        dot(p(l + inset, ly)),
        dot(p(r - inset, ly)),
        line(p(12, b), p(12, 19.25), { min: 20 }),
        line(p(l + inset, b), p(l + inset - splay, floor)),
        line(p(r - inset, b), p(r - inset + splay, floor)),
      ]),
    };
  },
});
