import { defineIcon, line, part, polygon, polyline } from '@castalia/dsl';
import { strokeK } from './home.ts';

/**
 * The engine block (UI units, centrelines), the check-engine symbol: a block (x `l`–`r`, `t`–`b`) with the cap on a
 * short neck above it, a mount bracket on the left wall, and the fan housing flaring out to the right edge.
 */
export const ENGINE = { l: 6.25, r: 16.5, t: 9.5, b: 19, cap: [8.5, 14.25, 4.5], bracket: [2.75, 11.5, 17], fan: [21.25, 9.5, 18.5] } as const;

/**
 * Engine: the motor block from the dashboard's check-engine light: a block with a capped neck on top, a bracket on
 * the left and a flared housing on the right. Solid: the block fills.
 */
export default defineIcon({
  id: 'engine',
  tier: 'standard',
  solid: true,
  tags: ['motor', 'check engine', 'car', 'mechanic', 'repair', 'automotive'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { r, t, b, cap, bracket, fan } = ENGINE;
    // At 16 the block steps right so the bracket post keeps a stroke-wide gap.
    const l = k > 2 ? ENGINE.l + 1 : ENGINE.l;
    const capY = k > 2 ? 4 : cap[2];
    const mid = (t + b) / 2;
    return {
      block: part([
        polygon(
          [
            [...p(l, t + 2.5), s(1.2)],
            [...p(l + 2.5, t), s(1.2)],
            [...p(r, t), s(1.5)],
            [...p(r, b), s(1.5)],
            [...p(l + 2, b), s(1.5)],
            [...p(l, b - 2), s(1.2)],
          ],
          { fill: true },
        ),
      ]),
      cap: part([line(p(12, t), p(12, capY)), line(p(cap[0], capY), p(cap[1], capY))]),
      bracket: part([line(p(bracket[0], bracket[1]), p(bracket[0], bracket[2])), line(p(bracket[0], mid), p(l, mid))]),
      fan: part([polyline([p(r, 11), [...p(fan[0], fan[1]), s(1.2)], [...p(fan[0], fan[2]), s(1.2)], p(r, 16)])]),
    };
  },
});
