import { defineIcon, line, part, polyline, type Ctx } from '@castalia/dsl';
import { scaledCheck } from './check.ts';

/**
 * The ballot box and ballot (UI units, centrelines). The box: `l`–`r` wide, lid edge at `top` down to `b`,
 * corners reach 3.5, wider than tall so it sits as a solid crate. Across its face below the lid runs the
 * slot, `sw` each side of x 12. The ballot stands in the slot, narrower than it (half width `half`), its sides
 * coming down past the lid edge (which stops at them, the paper in front) to the slot; top corners reach 2.
 * The set's check sits on its upper part at scale `k`, centre `cy`. At 16px the box widens to the live edges
 * and the ballot narrows, so the slot's ends keep a stroke of air to the walls.
 */
export function ballot({ stroke, s }: Ctx) {
  const w = stroke / s(1);
  if (w > 2) return { l: 2.75, r: 21.25, top: 10.5, slot: 15, b: 20, sw: 4.75, half: 3.5, card: 3.25, k: 0.27, cy: 7 };
  if (w > 1.6) return { l: 4, r: 20, top: 11, slot: 15, b: 20.5, sw: 5.25, half: 3.75, card: 4, k: 0.3, cy: 7.5 };
  return { l: 4, r: 20, top: 11, slot: 15, b: 20.5, sw: 5.25, half: 3.75, card: 4, k: 0.3, cy: 7.5 };
}

/** Vote: a ballot with a check half pushed into the slot of a ballot box. Outline only. */
export default defineIcon({
  id: 'vote',
  tier: 'standard',
  tags: ['ballot', 'poll', 'election', 'ballot box', 'check', 'choose'],
  category: 'communication',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { l, r, top, slot, b: B, sw, half, card, k, cy } = ballot(ctx);
    const reach = s(3.5);
    const [pl, pr] = [12 - half, 12 + half];
    const [a, b, c] = scaledCheck(k).map(([x, y]) => [x, y + cy - 12] as [number, number]);
    return {
      box: part([
        polyline([p(pr, top), [...p(r, top), reach], [...p(r, B), reach], [...p(l, B), reach], [...p(l, top), reach], p(pl, top)]),
        line(p(12 - sw, slot), p(12 + sw, slot)),
      ]),
      ballot: part([
        polyline([p(pl, slot), [...p(pl, card), s(2)], [...p(pr, card), s(2)], p(pr, slot)]),
        polyline([p(...a!), [...p(...b!), s(1.2)], p(...c!)]),
      ]),
    };
  },
});
