import { arc, defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { n, type P } from './cloud.ts';

/** A crescent (UI units): the lit disc (`c`, `R`) and the disc that bites it (`bite`, `r`). */
export interface Crescent {
  readonly c: P;
  readonly R: number;
  readonly bite: P;
  readonly r: number;
}

/**
 * The family crescent, as cloud-moon draws it (UI units): a lit disc of 5.5 bitten from the upper right by a disc
 * of 4.5 set 3.5 right and 1.5 up, so the horns point right and a little up.
 */
export const CRESCENT = { R: 5.5, bite: [3.5, -1.5] as P, r: 4.5 } as const;

/** The family crescent with its lit disc centred on `c`, scaled `f`. */
export function crescentAt(c: P, f = 1): Crescent {
  const { R, bite, r } = CRESCENT;
  return { c, R: R * f, bite: [c[0] + bite[0] * f, c[1] + bite[1] * f], r: r * f };
}

/** The two horn tips (where the discs cross), the lower one first. */
export function horns({ c, R, bite, r }: Crescent): [P, P] {
  const d = Math.hypot(bite[0] - c[0], bite[1] - c[1]);
  const u: P = [(bite[0] - c[0]) / d, (bite[1] - c[1]) / d];
  const a = (R * R - r * r + d * d) / (2 * d);
  const h = Math.sqrt(R * R - a * a);
  const m: P = [c[0] + a * u[0], c[1] + a * u[1]];
  return [
    [m[0] - h * u[1], m[1] + h * u[0]],
    [m[0] + h * u[1], m[1] - h * u[0]],
  ];
}

/** The crescent outline (UI units): the lit disc's long arc round the lower left, back along the bite. */
export function crescentD(m: Crescent): string {
  const { R, r } = m;
  const [A, B] = horns(m);
  return `M${n(A[0])} ${n(A[1])}A${n(R)} ${n(R)} 0 1 1 ${n(B[0])} ${n(B[1])}A${n(r)} ${n(r)} 0 0 0 ${n(A[0])} ${n(A[1])}Z`;
}

/** The crescent as an element (`fill` for the solid). */
export function crescentShape(ctx: Ctx, m: Crescent, options: { fill?: boolean } = {}): Element {
  return path(transformPath(crescentD(m), { scale: ctx.s(1) }), options);
}

/**
 * The standalone moon: the family crescent at 1.6×, lit disc 8.8, placed so the crescent's box sits on the
 * canvas centre (its mass is the lit left side, so the disc centre sits right of 12).
 */
export const MOON: Crescent = crescentAt([13.25, 11.75], 1.6);

/**
 * Moon: the family crescent (cloud-moon's moon, larger), horns to the upper right, and from 24px the house
 * highlight on the broad lower-left limb, three units in. The anchor for every moon icon. Solid: the crescent
 * fills, the highlight cut out. Motion: a pop on state change (light / dark toggle).
 */
export default defineIcon({
  id: 'moon',
  tier: 'standard',
  tags: ['night', 'dark mode', 'crescent', 'evening', 'sleep', 'lunar'],
  category: 'weather',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      moon: part(
        [crescentShape(ctx, MOON, { fill: true }), arc(p(...MOON.c), s(MOON.R - 3), 135, 195, { knock: true, min: 24 })],
        { origin: p(...MOON.c) },
      ),
    };
  },
  motion: { recipes: [pop(['moon'])] },
});
