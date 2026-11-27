import { defineIcon, part, polyline, type Ctx, type Element } from '@castalia/dsl';
import { digitOne } from './number.ts';

/**
 * "123" set in a row (UI units, centrelines), 12 tall (6–18), built like letter-b: straight runs with squircle
 * corners (reach 3.5 on the bowls, 2 where the 2's neck turns, joints 1.2), not a type face. The 1 is number's
 * flagged stem; the 2 a flat top, a rounded shoulder and a diagonal into a flat foot; the 3 two stacked boxed
 * bowls, the lower one wider, as letter-b's. Digits 5 wide, 3.5 apart (3.75 at 16, where facing sides are rounds).
 */
const ROW = { t: 6, b: 18, w: 5 } as const;

function two({ p, s }: Ctx, x0: number): Element {
  const { t, b, w } = ROW;
  const x1 = x0 + w;
  return polyline([p(x0, t), [...p(x1, t), s(3.5)], [...p(x1, t + 4.5), s(2)], [...p(x0, b), s(1.2)], p(x1, b)]);
}

function three({ p, s }: Ctx, x0: number): Element[] {
  const { t, b, w } = ROW;
  const x1 = x0 + w;
  const m = t + 5.5;
  const mid = x0 + 1.5;
  return [
    polyline([p(x0, t), [...p(x1 - 0.5, t), s(3.5)], [...p(x1 - 0.5, m), s(3.5)], p(mid, m)]),
    polyline([p(mid, m), [...p(x1, m), s(3.5)], [...p(x1, b), s(3.5)], p(x0, b)]),
  ];
}

/** Numbers: the digits "123" in a row, drawn as strokes (no text). A glyph: no solid. */
export default defineIcon({
  id: 'numbers',
  tier: 'standard',
  glyph: true,
  tags: ['digits', 'numerals', 'numeric', 'count', 'sequence', 'figures'],
  category: 'text-editing',
  parts: (ctx) => {
    const g = ctx.stroke / ctx.s(1) > 2 ? 3.75 : 3.5;
    const flag = [2.25, 2] as const;
    const total = flag[0] + 2 * g + 2 * ROW.w;
    const x0 = 12 - total / 2;
    const one = x0 + flag[0];
    const x2 = one + g;
    const x3 = x2 + ROW.w + g;
    return {
      one: part(digitOne(ctx, one, ROW.t, ROW.b, flag)),
      two: part([two(ctx, x2)]),
      three: part(three(ctx, x3)),
    };
  },
});
