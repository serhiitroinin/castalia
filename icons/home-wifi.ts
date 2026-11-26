import { arc, defineIcon, dot, part, type Ctx, type Element } from '@castalia/dsl';
import { HOUSE, houseOutline, strokeK } from './home.ts';

/**
 * The wifi mark inside the house: a source dot two strokes above the floor and arcs opening upward round
 * it, each a stroke of counter outside the last (radius 2k + 0.25, then double). Each arc spans as wide as
 * it can (up to 100°) while keeping a stroke clear of the walls. The second arc ships only where it still
 * spans 70° or more (24 and 20); at 16 one wave.
 */
function wifi(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const c = [12, HOUSE.b - 2 * k - 0.25] as const;
  const r1 = 2 * k + 0.25;
  const room = (HOUSE.r - HOUSE.l) / 2 - 2 * k; // centreline half-width the arcs may reach
  const half = (r: number): number => Math.min(50, (Math.asin(Math.min(1, room / r)) * 180) / Math.PI);
  const wave = (r: number): Element => arc(p(...c), s(r), 270 - half(r), 270 + half(r));
  const out = [dot(p(...c)), wave(r1)];
  if (half(2 * r1) >= 35) out.push(wave(2 * r1));
  return out;
}

/** Home-wifi: home's house, door dropped, with wifi waves rising from a dot on the floor. No solid. */
export default defineIcon({
  id: 'home-wifi',
  tier: 'standard',
  tags: ['house', 'home', 'wireless', 'internet', 'network', 'connected'],
  category: 'navigation',
  parts: (ctx) => ({
    house: part([houseOutline(ctx, { door: false })], { origin: ctx.p(12, 12) }),
    wifi: part(wifi(ctx), { origin: ctx.p(12, HOUSE.b) }),
  }),
});
