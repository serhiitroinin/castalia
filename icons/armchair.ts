import { defineIcon, line, part, polygon, polyline, type Ctx, type Element } from '@castalia/dsl';
import { SEAT, slab } from './chair.ts';

/**
 * An upholstered seat seen from the front (UI units, centrelines): a body from `l` to `r` whose arms rise to
 * `arm` either side of a seat cushion at `seat`, its base at `base`; a squircle back (reach 3.5) rising from the
 * middle of each arm to `back`; short feet under the arms to the floor. Each arm is a slab wide (3 / 3.6 / 4.5 →
 * at least 4), so its counter stays open at 16. From 20px the cushion's front corners drop to the base, so the arms
 * read as blocks.
 */
export const UPHOLSTERY = { arm: 10, seat: 13.5, base: 18 } as const;

export function upholstered(ctx: Ctx, { l, r, back }: { l: number; r: number; back: number }): Record<string, ReturnType<typeof part>> {
  const { p, s } = ctx;
  const { arm, seat, base } = UPHOLSTERY;
  const aw = Math.max(4, slab(ctx));
  const body = polygon([
    [...p(l, arm), s(2)],
    [...p(l + aw, arm), s(1.5)],
    [...p(l + aw, seat), s(1.2)],
    [...p(r - aw, seat), s(1.2)],
    [...p(r - aw, arm), s(1.5)],
    [...p(r, arm), s(2)],
    [...p(r, base), s(2)],
    [...p(l, base), s(2)],
  ]);
  const bl = l + aw / 2;
  const br = r - aw / 2;
  const backrest = polyline([
    [...p(bl, arm), 0],
    [...p(bl, back), s(3.5)],
    [...p(br, back), s(3.5)],
    [...p(br, arm), 0],
  ]);
  const sides: Element[] = [
    line(p(l + aw, seat), p(l + aw, base), { min: 20 }),
    line(p(r - aw, seat), p(r - aw, base), { min: 20 }),
  ];
  return {
    back: part([backrest]),
    body: part([body, ...sides]),
    feet: part([line(p(bl, base), p(bl, SEAT.floor)), line(p(br, base), p(br, SEAT.floor))]),
  };
}

/**
 * Armchair: one upholstered seat, front-on, narrower than the sofa (x 4–20) with a tall back (to 3), so the pair
 * tells apart by width and back height. No solid.
 */
export default defineIcon({
  id: 'armchair',
  tier: 'standard',
  tags: ['lounge chair', 'easy chair', 'seat', 'furniture', 'living room', 'couch'],
  category: 'home',
  parts: (ctx) => upholstered(ctx, { l: 4, r: 20, back: 3 }),
});
