import { defineIcon, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * The navigation arrowhead (UI units, centrelines), drawn pointing up about its own origin and then turned 45°
 * to point north-east: tip `tip` above the origin, wing tips `wing` out and down, the notch `notch` below the
 * origin on the axis. `at` places the origin so the turned shape's box sits centred on the live area. Broader than gps's
 * arrow (whose ring carries the meaning) and with no crease, so it stays apart from send's paper plane.
 */
export const ARROWHEAD = { tip: 10, wing: [8, 8] as Vec, notch: 3.5, at: [14.25, 9.75] as Vec } as const;

/** Where to draw the arrowhead: its origin at `at`, scaled by `f` (reaches are not scaled), optionally with another notch depth. */
export interface ArrowPlace {
  readonly at: Vec;
  readonly f: number;
  readonly notch?: number;
}
export const ARROW_HOME: ArrowPlace = { at: ARROWHEAD.at, f: 1 };

const turn = ({ at, f }: ArrowPlace, [u, v]: Vec): Vec => {
  const c = Math.SQRT1_2 * f;
  return [at[0] + c * (u - v), at[1] + c * (u + v)];
};

/** The arrowhead's four corners, turned and placed: tip, right wing, notch, left wing. */
export function arrowheadPoints(place: ArrowPlace = ARROW_HOME): Vec[] {
  const { tip, wing } = ARROWHEAD;
  const notch = place.notch ?? ARROWHEAD.notch;
  const at = (q: Vec): Vec => turn(place, q);
  return [at([0, -tip]), at([wing[0], wing[1]]), at([0, notch]), at([-wing[0], wing[1]])];
}

/** The arrowhead as one closed squircle polygon (tip 1.5, wings and notch 2); `fill` in solid. */
export function arrowhead({ p, s }: Ctx, options: { fill?: boolean } = {}, place: ArrowPlace = ARROW_HOME): Element {
  const [t, r, n, l] = arrowheadPoints(place);
  return polygon(
    [
      [...p(...t!), s(1.5)],
      [...p(...r!), s(2)],
      [...p(...n!), s(2)],
      [...p(...l!), s(2)],
    ],
    options,
  );
}

/**
 * Navigation: a lone arrowhead pointer heading north-east ("you, going this way"), wings swept back and a soft
 * notch between them. Not gps (the same idea held in a ring) and not compass (a diamond needle). Solid: filled.
 * Hover: the arrow darts forward along its heading.
 */
export default defineIcon({
  id: 'navigation',
  tier: 'standard',
  tags: ['near me', 'location arrow', 'direction', 'heading', 'gps', 'pointer'],
  category: 'maps',
  solid: true,
  parts: (ctx) => ({
    arrow: part([arrowhead(ctx, { fill: true })], { origin: ctx.p(12, 12) }),
  }),
  motion: { recipes: [nudge('arrow', [Math.SQRT1_2, -Math.SQRT1_2])] },
});
