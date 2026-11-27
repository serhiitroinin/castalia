import { defineIcon, part, path, polyline, transformPath, type Ctx, type Element } from '@castalia/dsl';

/**
 * Two rows of digits, "10" over "01" (UI units, centrelines), in two columns centred at x `colA` and `colB`.
 * Each row is `h` tall: the top row from `top`, the bottom row ending at 24 − `top`, so the rows keep a
 * stroke of air at 16 (4.5 apart). A "0" is a capsule `zw` wide (file-digit's 0, counter at least a stroke
 * wide at 16); a "1" is a stem a quarter right of its column centre with a flag running `flag` down-left
 * from its top, as file-digit's.
 */
const BIN = { colA: 7.75, colB: 16.25, top: 2.75, h: 7, zw: 4.75, flag: [2, 2] as const } as const;

/** A "0" centred on x `cx`, from `t` to `b`. */
function zero({ s }: Ctx, cx: number, t: number, b: number): Element {
  const w = BIN.zw / 2;
  const d = `M${cx - w} ${t + w}A${w} ${w} 0 0 1 ${cx + w} ${t + w}V${b - w}A${w} ${w} 0 0 1 ${cx - w} ${b - w}Z`;
  return path(transformPath(d, { scale: s(1) }));
}

/** A "1" in the column centred on x `cx`, from `t` to `b`: stem and flag. */
function one({ p }: Ctx, cx: number, t: number, b: number): Element {
  const x = cx + 0.5;
  return polyline([p(x - BIN.flag[0], t + BIN.flag[1]), p(x, t), p(x, b)]);
}

/**
 * Binary: the digits "10" over "01", drawn as strokes (no text): capsule zeros and flagged ones, set in two
 * columns so each digit sits over its opposite. No solid.
 */
export default defineIcon({
  id: 'binary',
  tier: 'standard',
  tags: ['bits', 'digits', 'zero', 'one', 'data', 'code'],
  category: 'dev',
  parts: (ctx) => {
    const { colA, colB, top, h } = BIN;
    const [t1, b1, t2, b2] = [top, top + h, 24 - top - h, 24 - top];
    return {
      top: part([one(ctx, colA, t1, b1), zero(ctx, colB, t1, b1)]),
      bottom: part([zero(ctx, colA, t2, b2), one(ctx, colB, t2, b2)]),
    };
  },
});
