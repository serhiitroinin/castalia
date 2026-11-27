import { defineIcon, dot, line, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The office block (UI units, centrelines): walls x `l`–`r` from the ground up to a soft roof at `t` (reach 2,
 * hospital's), a door x `dl`–`dr` up to `dt` (4.5 wide so its jambs keep the ink gap at 16) and the ground line
 * x `gl`–`gr` (building-complex's).
 */
export const BUILDING = { l: 5, r: 19, t: 2.75, ground: 21.25, gl: 2.5, gr: 21.5, dl: 9.75, dr: 14.25, dt: 16.75 } as const;

/** Window dots: two columns, three rows from 20 (two at 16, more spread). */
export function windowCentres(ctx: Ctx): Vec[] {
  const rows = strokeK(ctx) > 2 ? [7, 12] : [6.75, 10.25, 13.75];
  return rows.flatMap((y) => [[8.75, y] as Vec, [15.25, y] as Vec]);
}

/**
 * The block's elements: walls, roof and door as one closed outline (filled with the door notched out when
 * `fill`), the ground line, and the window dots (cut out of a filled block). `door` moves the door sideways
 * (UI units), for a badge in the corner, or leaves it out (`false`).
 */
export function buildingElements(ctx: Ctx, { fill = false, door = 0 as number | false } = {}): Element[] {
  const { p, s } = ctx;
  const { l, r, t, ground, gl, gr, dt } = BUILDING;
  const shift = door === false ? 0 : door;
  const [dl, dr] = [BUILDING.dl + shift, BUILDING.dr + shift];
  const notch: [number, number, number][] =
    door === false
      ? []
      : [[...p(dr, ground), 0], [...p(dr, dt), s(1.5)], [...p(dl, dt), s(1.5)], [...p(dl, ground), 0]];
  const knock = fill ? { knock: true as const } : {};
  return [
    polygon(
      [
        [...p(l, ground), 0],
        [...p(l, t), s(2)],
        [...p(r, t), s(2)],
        [...p(r, ground), 0],
        ...notch,
      ],
      fill ? { fill: true } : {},
    ),
    line(p(gl, ground), p(gr, ground)),
    ...windowCentres(ctx).map((c) => dot(p(...c), undefined, knock)),
  ];
}

/**
 * Building: an office block on the ground line, soft roof corners, a door in the middle and a grid of window
 * dots (2×3, 2×2 at 16). Solid: the block fills, the door notched and the windows cut out.
 */
export default defineIcon({
  id: 'building',
  tier: 'rich',
  tags: ['office', 'company', 'business', 'workplace', 'organisation', 'tower'],
  category: 'maps',
  solid: true,
  parts: (ctx) => ({ building: part(buildingElements(ctx, { fill: ctx.solid })) }),
});
