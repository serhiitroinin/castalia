import { defineIcon, dot, line, part, polygon, type Ctx } from '@castalia/dsl';

/**
 * The crown (UI units, centrelines): straight sides standing on a flat base, three points along the top (the middle
 * one tallest) with two valleys between them, and a band across the foot. A different form from chess-queen's
 * ball-tipped coronet on a pedestal.
 */
const CROWN = {
  base: { l: 3.75, r: 20.25, y: 19.5 },
  sideTop: 7,
  valley: { dx: 4.25, y: 11.75 },
  peak: 3.5,
  band: 15,
} as const;

/** The crown's outline: base corners at reach 2, points and valleys crisp at 1.2. Filled in the solid. */
function crownShape({ p, s }: Ctx): ReturnType<typeof polygon> {
  const { base: b, sideTop, valley: v, peak } = CROWN;
  return polygon(
    [
      [...p(b.l, b.y), s(2)],
      [...p(b.l, sideTop), s(1.2)],
      [...p(b.l + v.dx, v.y), s(1.2)],
      [...p(12, peak), s(1.2)],
      [...p(b.r - v.dx, v.y), s(1.2)],
      [...p(b.r, sideTop), s(1.2)],
      [...p(b.r, b.y), s(2)],
    ],
    { fill: true },
  );
}

/**
 * Crown: a royal crown with three points, the middle one tallest, and a band across its foot (4.5 above the base,
 * the gap a 16px stroke needs); from 20 up a jewel sits under the middle point. Solid: filled crown, band and
 * jewel cut out.
 */
export default defineIcon({
  id: 'crown',
  tier: 'rich',
  tags: ['king', 'queen', 'royal', 'premium', 'winner', 'vip'],
  category: 'gaming',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const { base: b, band } = CROWN;
    return {
      crown: part([crownShape(ctx)]),
      band: part([line(p(b.l, band), p(b.r, band), { knock: solid })]),
      jewel: part([dot(p(12, 10.25), s(1.25), { knock: solid, min: 20 })]),
    };
  },
});
