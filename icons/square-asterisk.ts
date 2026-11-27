import { defineIcon, line, part } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { arrowBox } from './square-arrow-right.ts';

/**
 * Arm length from the centre (UI units): circle-plus's `markArm` plus half a unit, because six arms meeting at one
 * point clot at 16 unless they run longer; the ends still clear the box by a 16px stroke.
 */
const ARM = markArm + 0.5;

/**
 * square.ts's box (square-arrow-right's `arrowBox`, 3–21, reach 5) holding a six-armed asterisk: one upright bar
 * and two crossing it at ±60°, arms 4.5, round ends. No solid.
 */
export default defineIcon({
  id: 'square-asterisk',
  tier: 'lean',
  tags: ['asterisk', 'required', 'password', 'wildcard', 'square', 'mandatory'],
  category: 'shapes',
  parts: (ctx) => {
    const { p } = ctx;
    const bars = [90, 30, -30].map((deg) => {
      const a = (deg * Math.PI) / 180;
      const dx = ARM * Math.cos(a);
      const dy = ARM * Math.sin(a);
      return line(p(12 - dx, 12 - dy), p(12 + dx, 12 + dy));
    });
    return { box: arrowBox(ctx), mark: part(bars, { origin: p(12, 12) }) };
  },
});
