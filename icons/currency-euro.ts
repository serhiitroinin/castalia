import { defineIcon, line, part, polyline, type Ctx, type Element } from '@castalia/dsl';
import { strokeK } from './coin.ts';
import { CAP } from './dollar.ts';

/**
 * The euro sign drawn, not set, on the currency family's cap box: a boxed C as one stroke, the same build as the
 * dollar's S (container reach 5 on the closed side, clamped to fit, and terminals hooked back 2.5 towards the
 * middle at reach 2), 10 wide, with two bars that start 1.5 left of the C and stop 5 inside it. The bars sit a
 * stroke either side of the centre line (2 at 20 and up, 2.25 at 16), so a stroke of air stays between them.
 */
const W = 10;
const OVER = 1.5;
const INTO = 5;
const HOOK = 2.5;

export function euroSign(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const { t, b } = CAP;
  const cy = (t + b) / 2;
  const g = Math.max(2, strokeK(ctx));
  const l = 12 - (W + OVER) / 2 + OVER;
  const r = l + W;
  return [
    polyline([p(r, t + HOOK), [...p(r, t), s(2)], [...p(l, t), s(5)], [...p(l, b), s(5)], [...p(r, b), s(2)], p(r, b - HOOK)]),
    line(p(l - OVER, cy - g), p(l + INTO, cy - g)),
    line(p(l - OVER, cy + g), p(l + INTO, cy + g)),
  ];
}

/** Currency-euro: the bare euro sign. A glyph: no solid. */
export default defineIcon({
  id: 'currency-euro',
  tier: 'standard',
  glyph: true,
  tags: ['eur', 'euro', 'money', 'price', 'europe', 'currency'],
  category: 'finance',
  parts: (ctx) => ({ sign: part(euroSign(ctx)) }),
});
