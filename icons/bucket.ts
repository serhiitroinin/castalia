import { arc, defineIcon, line, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** The pail (UI units, upright): a tapered body, wide at the rim, and a bail handle arcing over it. */
export const PAIL = {
  top: 8.5,
  bottom: 21,
  rim: [4.25, 19.75],
  base: [6.25, 17.75],
  bail: { c: [12, 10] as Vec, r: 7.75 },
  /** The hoop around the body (from 20px). */
  hoop: 13,
} as const;

/**
 * Where the placed pail sits: turned `rotate` degrees clockwise about `about`, scaled by `f`, then moved to `at`.
 * `reach` gives the rim and base corner reaches (from the reach ladder) for that scale.
 */
export interface PailPlace {
  readonly rotate: number;
  readonly about: Vec;
  readonly f: number;
  readonly at: Vec;
  readonly reach: readonly [number, number];
}
export const UPRIGHT: PailPlace = { rotate: 0, about: [12, 12], f: 1, at: [12, 12], reach: [1.2, 3.5] };

/**
 * The pail's elements at a place: body (`fill` in a solid), bail handle, and the hoop from 20px. Reaches shrink with
 * the scale so the corners keep their look.
 */
export function pailParts(ctx: Ctx, place: PailPlace = UPRIGHT, options: { hoop?: boolean; bail?: boolean } = {}): Element[] {
  const { p, s } = ctx;
  const { rotate, about, f, at, reach } = place;
  const a = (rotate * Math.PI) / 180;
  const T = (x: number, y: number): Vec => {
    const [dx, dy] = [(x - about[0]) * f, (y - about[1]) * f];
    return p(at[0] + dx * Math.cos(a) - dy * Math.sin(a), at[1] + dx * Math.sin(a) + dy * Math.cos(a));
  };
  const { top, bottom, rim, base, bail, hoop } = PAIL;
  const hoopX = (y: number): [number, number] => {
    const t = (y - top) / (bottom - top);
    return [rim[0] + (base[0] - rim[0]) * t, rim[1] + (base[1] - rim[1]) * t];
  };
  const end = (Math.asin((top - bail.c[1]) / bail.r) * 180) / Math.PI;
  const [hl, hr] = hoopX(hoop);
  const els: Element[] = [
    polygon([
      [...T(rim[0], top), s(reach[0])],
      [...T(rim[1], top), s(reach[0])],
      [...T(base[1], bottom), s(reach[1])],
      [...T(base[0], bottom), s(reach[1])],
    ], { fill: true }),
  ];
  if (options.bail !== false) els.push(arc(T(...bail.c), s(bail.r * f), 180 - end + rotate, 360 + end + rotate));
  if (options.hoop === true) els.push(line(T(hl, hoop), T(hr, hoop), { knock: true, min: 20 }));
  return els;
}

/**
 * Bucket: an upright pail, front view, tapering to the base, with a bail handle arcing over the rim and, from
 * 20px, a hoop round the body. The paint-bucket tips the same pail. No solid.
 */
export default defineIcon({
  id: 'bucket',
  tier: 'standard',
  tags: ['pail', 'water', 'container', 'cleaning', 'mop', 'garden'],
  category: 'tools',
  parts: (ctx) => ({
    bucket: part(pailParts(ctx), { origin: ctx.p(12, 21) }),
  }),
  motion: { recipes: [nudge('bucket', [0, -1])] },
});
