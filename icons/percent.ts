import { circle, defineIcon, dot, line, part, type Ctx, type Element, type Vec } from '@castalia/dsl';

/**
 * The percent sign about `c` (UI units, centrelines): a slash steeper than 45° (typeset, not a diagonal of the
 * square) with two small rounds either side of it, upper left and lower right. `scale` shrinks it about `c`;
 * `dots` draws the rounds as dots (badge-percent, where rings would close up).
 */
export interface PercentShape {
  readonly c: Vec;
  readonly scale: number;
  readonly dots?: boolean;
  /** Dot radius (UI units) when `dots`; the rulebook dot by default. */
  readonly dotR?: number;
}

/** The sign's numbers at scale 1, offsets from the centre: slash ends, round centres, round radius. */
export const PERCENT = { slash: [5, -8.25] as Vec, round: [-5, -4.75] as Vec, r: 2.75 } as const;

export function percentMark({ p, s }: Ctx, { c, scale, dots = false, dotR }: PercentShape): Element[] {
  const at = ([dx, dy]: Vec, sx = 1): Vec => p(c[0] + sx * dx * scale, c[1] + sx * dy * scale);
  const [a, b] = [at(PERCENT.slash), at(PERCENT.slash, -1)];
  const [u, v] = [at(PERCENT.round), at(PERCENT.round, -1)];
  const round = (q: Vec): Element => (dots ? dot(q, dotR === undefined ? undefined : s(dotR)) : circle(q, s(PERCENT.r * scale)));
  return [line(a, b), round(u), round(v)];
}

/**
 * Percent: a typeset % sign, the slash leaning right of 45° and two rings (r 2.75) clear of it by more than two
 * strokes. A bare glyph: no solid. The mark badge-percent sets in the seal.
 */
export default defineIcon({
  id: 'percent',
  tier: 'lean',
  glyph: true,
  tags: ['percentage', 'discount', 'rate', 'sale', 'ratio', 'interest'],
  category: 'commerce',
  parts: (ctx) => ({ sign: part(percentMark(ctx, { c: [12, 12], scale: 1 })) }),
});
