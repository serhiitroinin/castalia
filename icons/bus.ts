import { defineIcon, line, part } from '@castalia/dsl';
import { SIDE, sideBody } from './car.ts';
import { strokeK } from './home.ts';

/** The bus side (UI units, centrelines): roof `t`, the window strip's lower edge `sill`, window posts at `posts`. */
export const BUS = { t: 4.75, sill: 10.25, posts: [8.75, 14.75] } as const;

/**
 * Bus: a tall one-piece box side on, facing right, on car's floor line and wheels (`sideBody`): a window strip right
 * across under the roof, from 20 split by two posts. One box, square front: apart from van's raked nose and truck's
 * separate cab. Solid: the box fills, the sill and posts are cut out.
 */
export default defineIcon({
  id: 'bus',
  tier: 'rich',
  solid: true,
  tags: ['coach', 'public transport', 'transit', 'vehicle', 'commute', 'city bus'],
  category: 'transport',
  parts: (ctx) => {
    const { p } = ctx;
    const { l, r, b } = SIDE;
    const { t, sill, posts } = BUS;
    const front = strokeK(ctx) > 2 ? 3.5 : 4.5;
    const { body, wheels } = sideBody(ctx, [
      [l, b, 1.2],
      [l, t, 3.5],
      [r, t, front],
      [r, b, 1.2],
    ]);
    return {
      bus: part([
        ...body,
        line(p(l, sill), p(r, sill), { knock: true }),
        ...posts.map((x) => line(p(x, t), p(x, sill), { knock: true, min: 20 })),
        ...wheels,
      ]),
    };
  },
});
