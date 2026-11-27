import { circle, defineIcon, line, part, type Ctx } from '@castalia/dsl';

/**
 * Non-binary: the ⚲-family sign upright, gender-female turned over: the ring sits low on the centre line and a
 * straight stem rises from its top rim to a six-armed asterisk at the top (the stem runs on through the hub as the
 * upright arm; two strokes cross it at ±30° from level). The ring is smaller than gender-female's (5.25) so the
 * stem stays long under a full-size asterisk. At 16 the six arms clog, so the stem stops at the hub under a
 * two-stroke X (±50°). Round ends, as both. A glyph: no solid.
 */
export default defineIcon({
  id: 'non-binary',
  tier: 'standard',
  glyph: true,
  tags: ['nonbinary', 'enby', 'gender', 'identity', 'symbol', 'lgbtq'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    const r = small ? 5.0625 : 5.25;
    const cy = 21 - r;
    const arm = small ? 3 : 3.25;
    const tilt = small ? 50 : 30;
    const hub = [12, small ? 3 + arm * Math.sin((tilt * Math.PI) / 180) : 3 + arm] as const;
    const ray = (deg: number) => {
      const a = (deg * Math.PI) / 180;
      const [dx, dy] = [arm * Math.cos(a), arm * Math.sin(a)];
      return line(p(hub[0] - dx, hub[1] - dy), p(hub[0] + dx, hub[1] + dy));
    };
    return {
      ring: part([circle(p(12, cy), s(r))]),
      stem: part([line(p(12, cy - r), p(12, small ? hub[1] : 3))]),
      star: part([ray(tilt), ray(-tilt)], { origin: p(...hub) }),
    };
  },
});
