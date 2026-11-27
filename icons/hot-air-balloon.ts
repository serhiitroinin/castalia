import { defineIcon, line, part, path, roundedRect } from '@castalia/dsl';
import { strokeK } from './home.ts';

/**
 * The balloon (UI units, centrelines): the envelope a circle of radius `R` about `c` down to the shoulders at
 * `shoulder`° below the horizontal, tapering in straight lines to the mouth (half width `mouth`, at `mouthY`); two
 * ropes slant in from the mouth corners to the basket's top corners (x ±`basket`, `top` to `b`). The basket is small
 * enough that its sides and top stay curve-dominated. From 20 two gores curve from the crown to the mouth corners; at
 * 16 one straight centre gore keeps it from reading as a light bulb.
 */
export const BALLOON = { c: [12, 9.5], R: 6.75, shoulder: 30, mouth: 2.5, mouthY: 15.5, basket: 1.75, top: 18, b: 21.25 } as const;

/** Hot-air-balloon: a round envelope tapering to the mouth, gores from 20, ropes to a small basket. No solid. */
export default defineIcon({
  id: 'hot-air-balloon',
  tier: 'standard',
  tags: ['balloon', 'flight', 'adventure', 'travel', 'sky', 'aerostat'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { c, R, shoulder, mouthY, basket, top, b } = BALLOON;
    const mouth = k > 2 ? 2.25 : BALLOON.mouth;
    const P = (x: number, y: number): string => p(x, y).map((v) => +v.toFixed(4)).join(' ');
    const a = (shoulder * Math.PI) / 180;
    const sx = R * Math.cos(a);
    const sy = c[1] + R * Math.sin(a);
    const rr = +(p(R, 0)[0] - p(0, 0)[0]).toFixed(4);
    const env = `M${P(c[0] - mouth, mouthY)}L${P(c[0] - sx, sy)}A${rr} ${rr} 0 1 1 ${P(c[0] + sx, sy)}L${P(c[0] + mouth, mouthY)}Z`;
    const gore = (side: 1 | -1): string =>
      `M${P(c[0], c[1] - R)}C${P(c[0] + side * 3.75, c[1] - R + 1)} ${P(c[0] + side * 3.25, mouthY - 3)} ${P(c[0] + side * mouth, mouthY)}`;
    return {
      envelope: part([
        path(env),
        ...(k > 2 ? [line(p(c[0], c[1] - R), p(c[0], mouthY))] : [path(gore(-1) + gore(1))]),
      ]),
      basket: part([
        line(p(c[0] - mouth, mouthY), p(c[0] - basket, top)),
        line(p(c[0] + mouth, mouthY), p(c[0] + basket, top)),
        roundedRect(...p(c[0] - basket, top), s(2 * basket), s(b - top), s(1.5)),
      ]),
    };
  },
});
