import { arc, defineIcon, dot, part, roundedRect, type Ctx, type Vec } from '@castalia/dsl';
import { trim } from './image.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The screen (UI units, centrelines): tv's and monitor's landscape squircle with reach 4.5 on
 * every corner, x 3.25–21.25 (in half a unit on the left so the 16px source dot stays in the live area), y 3.75–19.25. Its bottom-left corner is the source:
 * a dot there and two quarter waves around it opening up and right, r 4 and 8 (counters of 2.5); at 16 they
 * grow to 4.5 and 9 so every counter is a full stroke. The screen is cut back a stroke clear of the outer wave,
 * so its left wall and floor stop short of the waves.
 */
export const CAST = { l: 3.25, r: 21.25, t: 3.75, b: 19.25, reach: 4.5 } as const;

/** Wave radii at this size. */
export const castWaves = (ctx: Ctx): readonly [number, number] => (strokeK(ctx) > 2 ? [4.5, 9] : [4, 8]);

/** Cast: a screen whose bottom-left corner sends out a dot and two waves. No solid. */
export default defineIcon({
  id: 'cast',
  tier: 'standard',
  tags: ['chromecast', 'stream', 'screen', 'mirror', 'wireless', 'tv'],
  category: 'devices',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const { l, r, t, b, reach } = CAST;
    const src: Vec = [l, b];
    const [r1, r2] = castWaves(ctx);
    const c = p(...src);
    const clear = s(r2) + 2 * stroke;
    const screen = roundedRect(...p(l, t), s(r - l), s(b - t), s(reach));
    return {
      screen: part(trim(ctx, screen, (q) => Math.hypot(q[0] - c[0], q[1] - c[1]) < clear)),
      waves: part([dot(c), arc(c, s(r1), 270, 360), arc(c, s(r2), 270, 360)], { origin: c }),
    };
  },
});
