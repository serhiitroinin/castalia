import { arc, defineIcon, dot, line, part, roundedRect } from '@castalia/dsl';
import { strokeK } from './home.ts';

/**
 * The meter (UI units, centrelines): a round-topped head (x `l`–`r`, `t`–`neck`), its dial a half circle of
 * radius `dial` about `c` with a needle, the post from the head down to the foot, a short base across the foot.
 */
export const METER = { l: 6, r: 18, t: 2.75, neck: 14, c: [12, 9.5], dial: 3.5, foot: 21.25, base: 3 } as const;

/**
 * Parking-meter: a street meter: a rounded head with a gauge dial (half circle and needle, hub dot from 20) on a post
 * with a short base. No solid.
 */
export default defineIcon({
  id: 'parking-meter',
  tier: 'standard',
  tags: ['meter', 'pay', 'parking fee', 'coin', 'street', 'time'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { t, neck, c, foot, base } = METER;
    // At 16 the head widens a unit each side so the dial keeps a clear pixel from its walls.
    const [l, r] = k > 2 ? [METER.l - 1, METER.r + 1] : [METER.l, METER.r];
    const dial = k > 2 ? 3 : METER.dial;
    const a = (-55 * Math.PI) / 180;
    return {
      head: part([roundedRect(...p(l, t), s(r - l), s(neck - t), [s(5), s(5), s(2), s(2)])]),
      dial: part([
        arc(p(c[0], c[1]), s(dial), 180, 360),
        line(p(c[0], c[1]), p(c[0] + dial * 0.8 * Math.cos(a), c[1] + dial * 0.8 * Math.sin(a))),
        dot(p(c[0], c[1]), undefined, { min: 24 }),
      ]),
      post: part([line(p(12, neck), p(12, foot)), line(p(12 - base, foot), p(12 + base, foot))]),
    };
  },
});
