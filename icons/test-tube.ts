import { defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';

/**
 * Glassware, shared by beaker, flask-conical, flask-round, test-tube and test-tube-diagonal (UI units, centrelines).
 * Every vessel has the same two marks: a lip, a straight stroke across the open top that overhangs each wall by
 * `lip`, and a liquid line across the inside.
 */
export const GLASS = { lip: 1.5 } as const;

/** The lip across an opening centred on `cx` at height `y`, the walls `half` either side of the centre. */
export const lipD = (cx: number, y: number, half: number): string =>
  `M${cx - half - GLASS.lip} ${y}H${cx + half + GLASS.lip}`;

/**
 * The test tube drawn upright about x = 12 (UI units, centrelines): an open top at `top`, straight walls `w` apart
 * and a round bottom at `bottom`; the liquid line at `liquid`.
 */
export const TUBE = { top: 3.25, bottom: 20.75, w: 7.5, liquid: 12.5 } as const;

export interface Tube {
  readonly top: number;
  readonly bottom: number;
  readonly w: number;
  readonly liquid: number;
}

/** The tube's three strokes as path data (UI units): walls with the round bottom, the lip, the liquid line. */
export function tubeD({ top, bottom, w, liquid }: Tube = TUBE): { body: string; lip: string; liquid: string } {
  const h = w / 2;
  const turn = bottom - h;
  return {
    body: `M${12 - h} ${top}V${turn}A${h} ${h} 0 0 0 ${12 + h} ${turn}V${top}`,
    lip: lipD(12, top, h),
    liquid: `M${12 - h} ${liquid}H${12 + h}`,
  };
}

/** The tube's elements, turned `rotate` degrees (clockwise) about `about` and scaled to this size. */
export function tubeElements(ctx: Ctx, tube: Tube = TUBE, rotate = 0, about: readonly [number, number] = [12, 12]): Element[] {
  const T = (d: string) => path(transformPath(d, { rotate, about: [about[0], about[1]], scale: ctx.s(1) }));
  const d = tubeD(tube);
  return [T(d.body), T(d.lip), T(d.liquid)];
}

/** Test tube: an upright tube with a round bottom, a lip across the top and a liquid line. No solid. */
export default defineIcon({
  id: 'test-tube',
  tier: 'standard',
  tags: ['experiment', 'vial', 'lab', 'chemistry', 'sample', 'science'],
  category: 'science',
  parts: (ctx) => ({ tube: part(tubeElements(ctx), { origin: ctx.p(12, 12) }) }),
});
