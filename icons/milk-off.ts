import { defineIcon, elementGeometry, geometry as G, line, part, path, polygon, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { behind } from './_cut.ts';
import { is16 } from './server.ts';

/**
 * The carton (UI units, centrelines), milk.ts's three-quarter view made taller and narrower, with the sealed fin
 * standing on the ridge: front face `left`..`edge`, side face `edge`..`right`, eaves, ridge, and the fin's top.
 */
const C = { left: 4.75, edge: 13.75, right: 19.25, base: 21.25, eaves: 11.5, ridge: 6.75, fin: 2 } as const;
/** At 16px the roof drops so the fin stands taller and the side face widens: their gaps stay a 16px stroke wide. */
const C16 = { ...C, right: 19.75, eaves: 12, ridge: 8, fin: 2.5 } as const;

/** The carton's elements: outline, eaves line, front/side edge up the gable to the apex, and the fin. */
function carton(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const { left, edge, right, base, eaves, ridge, fin } = is16(ctx) ? C16 : C;
  const apex = (edge + right) / 2;
  const back = left + (apex - edge);
  return [
    polygon([
      [...p(left, base), s(2)],
      [...p(left, eaves), s(1.2)],
      [...p(back, ridge), s(1.2)],
      [...p(apex, ridge), s(1.2)],
      [...p(right, eaves), s(1.2)],
      [...p(right, base), s(2)],
    ]),
    ...(is16(ctx) ? [] : [line(p(left, eaves), p(right, eaves))]),
    polyline([p(edge, base), [...p(edge, eaves), s(1.2)], p(apex, ridge)]),
    polyline([p(back, ridge), [...p(back, fin), s(1.2)], [...p(apex, fin), s(1.2)], p(apex, ridge)]),
  ];
}

/**
 * The carton's pose: tipped `tilt` degrees clockwise and scaled about MID, landing at `at` (UI units), a little up
 * and left of centre so the slash shows evenly past both ends. At 16px it tips to 45°, square across the slash, the
 * shortest crossing, so the stubs survive the wider 16px gap.
 */
interface Pose {
  readonly tilt: number;
  readonly scale: number;
  readonly at: Vec;
}
const POSE: Pose = { tilt: 35, scale: 0.8, at: [11.5, 11.5] };
const POSE_16: Pose = { tilt: 45, scale: 0.84, at: [11.25, 11.25] };
const MID: Vec = [12, 12];

/** Turn and shrink elements about MID, landing it at AT (all in drawing units). */
function tilt(ctx: Ctx, els: readonly Element[]): Element[] {
  const { grid, p } = ctx;
  const { tilt: deg, scale: SCALE, at: AT } = is16(ctx) ? POSE_16 : POSE;
  const rad = (deg * Math.PI) / 180;
  const [cos, sin] = [Math.cos(rad), Math.sin(rad)];
  const [m, at] = [p(...MID), p(...AT)];
  const f = (q: Vec): Vec => {
    const d = G.sub(q, m);
    return [at[0] + SCALE * (d[0] * cos - d[1] * sin), at[1] + SCALE * (d[0] * sin + d[1] * cos)];
  };
  return els.map((el) => path(G.subpathsToD(elementGeometry(el, grid).map((sp) => G.mapSubpath(sp, f))), el.options));
}

/**
 * Milk-off: a gable-top carton (milk.ts's three-quarter view, taller, with the sealed fin on the ridge), whole and
 * tipped clockwise across the `off` slash (full diagonal, the line of `badge('off')`), which passes behind it
 * (`behind`, as fish-off and candy-off). Upright and cut, the slash took the roof's left slope and the box's lower
 * corner and left a dog-eared sheet ("file", "image"); whole, the fin, gable and peak say milk. The eaves line is
 * dropped at 16px. No solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'milk-off',
  tier: 'standard',
  tags: ['dairy free', 'lactose free', 'no milk', 'allergy', 'vegan', 'disabled'],
  category: 'food',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const box = tilt(ctx, carton(ctx));
    return {
      carton: part(box, { origin: p(12, 12) }),
      off: part(behind(ctx, box, slash)),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
