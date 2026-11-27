import { defineIcon, line, part, type Ctx } from '@castalia/dsl';

/**
 * Bars per size (UI units, centrelines): x positions across the live width, and which are guard bars. The pitch
 * keeps a stroke of air between bars once snapped (≥ 3 at 24, ≥ 4 at 20, ≥ 4.5 at 16), so the 16 and 20 drawings have five bars and the
 * 24 drawing seven.
 */
const BARS = {
  24: { x: [2.75, 5.75, 8.75, 12, 15.25, 18.25, 21.25], guard: [0, 3, 6] },
  20: { x: [2.75, 6.75, 12, 17.25, 21.25], guard: [0, 2, 4] },
  16: { x: [2.75, 7.375, 12, 16.625, 21.25], guard: [0, 2, 4] },
} as const;

/** Bar tops, the short bars' feet (room for the digits under them) and the guard bars' feet. */
const Y = { t: 4.25, short: 16, guard: 19.75 } as const;

/**
 * Barcode: a retail (EAN) code. Vertical bars with uneven gaps, the guard bars at both ends (and in the middle when
 * there is one) running on past the others into the space where the digits would print. No solid.
 */
export default defineIcon({
  id: 'barcode',
  tier: 'standard',
  tags: ['upc', 'ean', 'product code', 'scan', 'inventory', 'checkout'],
  category: 'commerce',
  parts: (ctx: Ctx) => {
    const { p, stroke, s } = ctx;
    const k = stroke / s(1);
    const set = k > 2 ? BARS[16] : k > 1.6 ? BARS[20] : BARS[24];
    const guards: readonly number[] = set.guard;
    return {
      bars: part(set.x.map((x, i) => line(p(x, Y.t), p(x, guards.includes(i) ? Y.guard : Y.short))), {
        origin: p(12, 12),
      }),
    };
  },
});
