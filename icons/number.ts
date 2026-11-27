import { defineIcon, line, part, polyline, type Ctx, type Element } from '@castalia/dsl';

/**
 * A "1" in the set's letter style (UI units, centrelines): a stem at `x` from `t` to `b` with a flag running
 * `flag` down-left from its top (binary's and file-digit's 1, scaled up). `foot` adds the base bar, `foot` wide,
 * centred on the stem, so the lone digit can't be read as an I or l.
 */
export function digitOne({ p }: Ctx, x: number, t: number, b: number, flag: readonly [number, number], foot = 0): Element[] {
  const stem = polyline([p(x - flag[0], t + flag[1]), p(x, t), p(x, b)]);
  return foot ? [stem, line(p(x - foot / 2, b), p(x + foot / 2, b))] : [stem];
}

/**
 * Number: a single "1" on letter-b's cap height (4–20): stem at 12.75 (half a unit right, the flag carries ink
 * left), a flag 4.5 across and 3.5 down, and a foot 9 wide. A glyph: no solid.
 */
export default defineIcon({
  id: 'number',
  tier: 'standard',
  glyph: true,
  tags: ['digit', 'numeral', 'one', 'numeric', 'count', 'figure'],
  category: 'text-editing',
  parts: (ctx) => ({ digit: part(digitOne(ctx, 12.75, 4, 20, [4.5, 3.5], 9)) }),
});
