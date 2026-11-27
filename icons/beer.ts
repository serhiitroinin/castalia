import { defineIcon, line, part, path, polygon, polyline, transformPath, type Ctx, type Element } from '@castalia/dsl';

/** The mug (UI units, centrelines): glass walls, the rim where the foam sits, and the base. */
export const MUG = { left: 5.25, right: 16.25, rim: 9, base: 21 } as const;

/** The foam head: three soft puffs rising from the rim, overhanging the walls a little. */
const FOAM =
  'M5.25 9C4 9 3.5 8 3.5 7C3.5 5.5 4.75 4.5 6.25 4.5C6.75 3.25 8 2.75 9.25 2.75C10.5 2.75 11.5 3.25 12.25 4' +
  'C13 3.25 14 3 15 3C16.75 3 18 4.25 18 5.75C18 7.5 17.5 9 16.25 9Z';

/**
 * The handle: a soft D off the right wall, joining high enough (y 10.75) that beer-off's slash, cut back the badge
 * gap, leaves the wall above the joint and the handle stays attached at 16px.
 */
const HANDLE = 'M16.25 10.75H18C19.5 10.75 20.75 12 20.75 13.5V15C20.75 16.5 19.5 17.75 18 17.75H16.25';

/**
 * Beer's elements, grouped as parts: the glass (open walls in the outline, a filled body in the solid), the foam
 * head (its bottom edge is the rim), the handle, and two glass ribs from 20px (`withRibs`). Shared by beer-off.
 */
export function beerElements(ctx: Ctx, withRibs = true): { glass: Element[]; foam: Element[]; handle: Element[] } {
  const { p, s, solid } = ctx;
  const T = (d: string): string => transformPath(d, { scale: s(1) });
  const { left, right, rim, base } = MUG;
  const ribs = (withRibs ? [8.875, 12.625] : []).map((x) => line(p(x, 12.5), p(x, 18), { knock: true, min: 20 }));
  const glass: Element[] = solid
    ? [
        polygon([[...p(left, rim), 0], [...p(right, rim), 0], [...p(right, base), s(3.5)], [...p(left, base), s(3.5)]], { fill: true }),
        line(p(left, rim), p(right, rim), { knock: true }),
        ...ribs,
      ]
    : [polyline([[...p(left, rim), 0], [...p(left, base), s(3.5)], [...p(right, base), s(3.5)], [...p(right, rim), 0]]), ...ribs];
  return { glass, foam: [path(T(FOAM), { fill: true })], handle: [path(T(HANDLE))] };
}

/**
 * Beer: a mug with a handle and a three-puff foam head over the rim; two glass ribs from 20px. Solid: glass and
 * foam fill, split by a cut along the rim, ribs cut out, the handle stays a line.
 */
export default defineIcon({
  id: 'beer',
  tier: 'rich',
  tags: ['mug', 'pint', 'ale', 'pub', 'bar', 'drink', 'alcohol', 'brewery'],
  category: 'food',
  solid: true,
  parts: (ctx) => {
    const { foam, glass, handle } = beerElements(ctx);
    return { foam: part(foam), glass: part(glass), handle: part(handle) };
  },
});
