import { circle, defineIcon, line, part, polygon, type Ctx, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';

/**
 * Trees: a small wood, a round broadleaf tree in front on the left and a taller fir behind it on the right (a
 * soft triangle, round at the tip and the two base corners), each on its own trunk. The fir is cut back around the
 * broadleaf's crown with the badge gap (`clearOf`), so it reads as behind. No solid.
 */
export default defineIcon({
  id: 'trees',
  tier: 'rich',
  tags: ['forest', 'woods', 'park', 'nature', 'tree', 'outdoors'],
  category: 'nature',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    const crownC: readonly [number, number] = [8, small ? 10.5 : 10.75];
    const crownR = 5.25;
    const crown = circle(p(...crownC), s(crownR));
    const fir: Element[] = [
      polygon([
        [...p(16, 2.75), s(2)],
        [...p(21.25, 16.5), s(1.5)],
        [...p(10.75, 16.5), s(1.5)],
      ]),
      line(p(16, 16.5), p(16, 21.25)),
    ];
    return {
      fir: part(clearOf(ctx, fir, [crown])),
      broadleaf: part([crown, line(p(crownC[0], crownC[1] + crownR), p(crownC[0], 21.25))]),
    };
  },
});
