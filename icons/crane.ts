import { arc, defineIcon, dot, line, part, polygon, polyline } from '@castalia/dsl';
import { strokeK } from './home.ts';

/**
 * The tower crane (UI units, centrelines): a mast between x `mast` standing on the floor `b`, the jib along `jib`
 * from the counter-jib's end `l` to the tip `r`, the apex `apex` over the mast tied to both ends, the cab under the
 * jib from the mast to x `cab` (floor `cabB`), the counterweight block under the counter-jib (x `l`–`weight`, down to
 * `weightB`) and the hook rope dropping at x `rope` to `hook`.
 */
export const CRANE = {
  l: 2.75,
  r: 21.25,
  b: 21.25,
  jib: 6.75,
  apex: 2.75,
  mast: [9, 13],
  cab: 16.5,
  cabB: 10.25,
  weight: 6,
  weightB: 10.25,
  rope: 19.5,
  hook: 14.25,
} as const;

/**
 * Crane: a tower crane: a braced lattice mast, a long jib to the right with the hook hanging on its rope, a short
 * counter-jib to the left carrying the counterweight block, the cab at the top of the mast and the apex tied to both
 * jib ends. No wheels (unlike truck), no solid.
 */
export default defineIcon({
  id: 'crane',
  tier: 'standard',
  tags: ['construction', 'lifting', 'hoist', 'tower crane', 'building site', 'jib'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const big = k <= 1.6;
    const { l, r, b, apex } = CRANE;
    // At 16 the mast widens, the cab and counterweight grow and the rope moves out so a clear pixel stays between them.
    const jib = big ? CRANE.jib : 7.25;
    const [m0, m1] = big ? CRANE.mast : [9.25, 13.75];
    // Below 24 the cab is the mast's top bay and the counterweight a block (dot): a clear stroke round each won't fit.
    const cab = big ? CRANE.cab : m1;
    const cabB = big ? CRANE.cabB : 11.75;
    const { weight, weightB } = CRANE;
    const rope = big ? CRANE.rope : 19;
    const hook = big ? CRANE.hook : 14.5;
    const h = 1.25;
    const mid = (m0 + m1) / 2;
    // The bracing zig-zags down the mast below the cab: three bays from 20, two at 16.
    const bays = big ? 3 : 2;
    const brace = Array.from({ length: bays + 1 }, (_, i) => p(i % 2 ? m1 : m0, cabB + ((b - cabB) * i) / bays));
    return {
      jib: part([
        polygon([p(l, jib), [...p(mid, apex), s(1.2)], p(r, jib)]),
        big
          ? polyline([p(l, jib), [...p(l, weightB), s(1.2)], [...p(weight, weightB), s(1.2)], p(weight, jib)])
          : dot(p(l + 1.5, jib + 1.5), s(1.75)),
      ]),
      mast: part([
        polyline([p(m0, jib), [...p(m0, b), s(1.2)], [...p(m1, b), s(1.2)], p(m1, jib)]),
        cab > m1 ? polyline([p(m0, cabB), [...p(cab, cabB), s(1.2)], p(cab, jib)]) : line(p(m0, cabB), p(m1, cabB)),
        polyline(brace),
      ]),
      hook: part([line(p(rope, jib), p(rope, hook)), arc(p(rope - h, hook), s(h), 0, 180)], {
        origin: p(rope, jib),
      }),
    };
  },
});
