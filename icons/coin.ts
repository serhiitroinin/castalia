import { arc, circle, defineIcon, part, type Ctx, type Element } from '@castalia/dsl';

/** Stroke in 24-unit space (2.25 at 16, 1.8 at 20, 1.5 at 24). */
export const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/** The full-size coin's centre and centreline radius: ink on the circle keyline (20), as circle-plus's ring. */
export const COIN_C: readonly [number, number] = [12, 12];
export const coinRadius = ({ s, hw }: Ctx): number => 10 - hw / s(1);

/**
 * The coin's edge (UI units in, ink out): a ring of centreline radius `r` about `c`, `fill` in the solid.
 */
export function coinEdge({ p, s }: Ctx, c: readonly [number, number], r: number, options: { fill?: boolean } = {}): Element {
  return circle(p(c[0], c[1]), s(r), options);
}

/**
 * The coin's inner rim: a ring two strokes inside the edge (a stroke of ink between them at every size), the raised
 * border struck on every coin. Knocked out as a stroke in the solid.
 */
export function coinRim(ctx: Ctx, c: readonly [number, number], r: number, options: { knock?: boolean; min?: 16 | 20 | 24 } = {}): Element {
  const { p, s } = ctx;
  return circle(p(c[0], c[1]), s(r - 2 * strokeK(ctx)), options);
}

/** The whole coin: edge plus rim. */
export function coin(ctx: Ctx, c: readonly [number, number], r: number): Element[] {
  return [coinEdge(ctx, c, r, { fill: true }), coinRim(ctx, c, r, { knock: ctx.solid })];
}

/**
 * Coin: a round coin on the circle keyline with its raised inner rim and, from 24, the house highlight inside the
 * rim, upper left (a stroke of air from it). Solid: filled disc, rim and highlight cut out.
 */
export default defineIcon({
  id: 'coin',
  tier: 'standard',
  tags: ['money', 'cent', 'change', 'token', 'payment', 'cash'],
  category: 'finance',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const r = coinRadius(ctx);
    const shine = arc(p(...COIN_C), s(r - 2 * strokeK(ctx) - 3), 195, 255, { knock: solid, min: 24 });
    return { coin: part([...coin(ctx, COIN_C, r), shine], { origin: p(...COIN_C) }) };
  },
});
