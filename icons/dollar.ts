import { defineIcon, line, part, polyline, type Ctx, type Element } from '@castalia/dsl';

/**
 * The currency family's cap box (UI units, centrelines): every bare currency sign (dollar, euro, pound, rupee, yen,
 * bitcoin) stands on the same 15-unit body, 4.5 to 19.5, centred on y 12. Signs with a bar through them (dollar,
 * bitcoin) let it run `STUB` past the body at each end.
 */
export const CAP = { t: 4.5, b: 19.5 } as const;
export const STUB = 2;

/** A dollar sign's box (UI units, centrelines): centre, S height and width, and how far the bar overruns the S. */
export interface DollarBox {
  readonly cx: number;
  readonly cy: number;
  readonly h: number;
  readonly w: number;
  readonly stub: number;
  /** Terminal hook length; default a fifth of the height. */
  readonly hook?: number;
}

/** The bare sign on the family's cap box: S 9 wide. */
export const DOLLAR: DollarBox = { cx: 12, cy: (CAP.t + CAP.b) / 2, h: CAP.b - CAP.t, w: 9, stub: STUB };

/**
 * The dollar sign drawn, not set: a boxed S as one stroke (as letter-b's bowls: squircle corners at the nested
 * reach 3.5, clamped to fit), its terminals hooked a fifth of the height back towards the spine (reach 2, clamped),
 * and a straight bar through its middle overrunning it by `stub` at both ends.
 */
export function dollarSign({ p, s }: Ctx, box: DollarBox, options: { knock?: boolean } = {}): Element[] {
  const { cx, cy, h, w, stub, hook = h / 5 } = box;
  const [t, b, l, r] = [cy - h / 2, cy + h / 2, cx - w / 2, cx + w / 2];
  return [
    polyline(
      [
        p(r, t + hook),
        [...p(r, t), s(2)],
        [...p(l, t), s(3.5)],
        [...p(l, cy), s(3.5)],
        [...p(r, cy), s(3.5)],
        [...p(r, b), s(3.5)],
        [...p(l, b), s(2)],
        p(l, b - hook),
      ],
      options,
    ),
    line(p(cx, t - stub), p(cx, b + stub), options),
  ];
}

/** Dollar: the bare dollar sign on the currency family's cap box. A glyph: no solid. */
export default defineIcon({
  id: 'dollar',
  tier: 'standard',
  glyph: true,
  tags: ['usd', 'money', 'price', 'cost', 'currency', 'cash'],
  category: 'finance',
  parts: (ctx) => ({ sign: part(dollarSign(ctx, DOLLAR)) }),
});
