import { defineIcon, line, part, path, polyline, transformPath, type Ctx } from '@castalia/dsl';

/** One arm: its top (centre of the round end) and the y where its U meets the trunk side. */
interface Arm {
  readonly top: number;
  readonly u: number;
}

/** Trunk half-width, the gap beside the trunk and the arm width (UI units), all at least twice the stroke. */
const T = 2.25;
const G = 3.75;
const A = 3.75;
const GROUND = [4.5, 19.5] as const;

/**
 * The saguaro (UI units) as one open path that starts and ends on the ground line, so the ground and the cactus
 * share a stroke instead of lying on top of each other. Each arm is one soft curve: a round top, a U of diameter
 * G where it rises beside the trunk, and a quarter-round elbow (radius A) under it.
 */
function cactusD(left: Arm, right: Arm, closed: boolean): string {
  const xl = 12 - T;
  const xr = 12 + T;
  const lb = left.u + G / 2 + A;
  const rb = right.u + G / 2 + A;
  const h = A / 2;
  const u = G / 2;
  return [
    closed ? `M${xl} 21V${lb}H${xl - G}` : `M${GROUND[0]} 21H${xl}V${lb}H${xl - G}`,
    `A${A} ${A} 0 0 1 ${xl - G - A} ${lb - A}V${left.top}`,
    `A${h} ${h} 0 0 1 ${xl - G} ${left.top}V${left.u}`,
    `A${u} ${u} 0 0 0 ${xl} ${left.u}V${2.75 + T}`,
    `A${T} ${T} 0 0 1 ${xr} ${2.75 + T}V${right.u}`,
    `A${u} ${u} 0 0 0 ${xr + G} ${right.u}V${right.top}`,
    `A${h} ${h} 0 0 1 ${xr + G + A} ${right.top}V${rb - A}`,
    `A${A} ${A} 0 0 1 ${xr + G} ${rb}H${xr}V21${closed ? 'Z' : `H${GROUND[1]}`}`,
  ].join('');
}

/** 16px: the trunk alone, standing on the ground line. */
function trunk16(closed: boolean): string {
  const top = `V${2.75 + T}A${T} ${T} 0 0 1 ${12 + T} ${2.75 + T}V21`;
  return closed ? `M${12 - T} 21${top}Z` : `M${GROUND[0]} 21H${12 - T}${top}H${GROUND[1]}`;
}

/**
 * Cactus: a saguaro, a round-topped trunk with a lower arm to the left and a higher arm to the right, rising from
 * soft elbows, standing on a line of ground drawn in the same stroke. 16px has no room for outlined arms with
 * open gaps, so the arms become single strokes with a round elbow. Solid: the cactus fills.
 */
export default defineIcon({
  id: 'cactus',
  tier: 'standard',
  tags: ['desert', 'succulent', 'plant', 'cacti', 'houseplant', 'western'],
  category: 'nature',
  solid: true,
  parts: (ctx: Ctx) => {
    const { p, s, stroke, solid } = ctx;
    // Fill needs a closed shape, so the solid closes the cactus and draws the ground as the two pieces beside it.
    const ground = solid ? [line(p(GROUND[0], 21), p(12 - T, 21)), line(p(12 + T, 21), p(GROUND[1], 21))] : [];
    if (stroke / s(1) > 2) {
      const xl = 12 - T;
      const xr = 12 + T;
      const reach = 2 * T;
      return {
        cactus: part(
          [
            path(transformPath(trunk16(solid), { scale: s(1) }), { fill: true }),
            ...ground,
            polyline([p(xl, 15.5), [...p(xl - reach, 15.5), s(2)], p(xl - reach, 10)]),
            polyline([p(xr, 12), [...p(xr + reach, 12), s(2)], p(xr + reach, 6.5)]),
          ],
          { origin: p(12, 21) },
        ),
      };
    }
    const d = cactusD({ top: 8.5, u: 11.5 }, { top: 5.5, u: 9 }, solid);
    return {
      cactus: part([path(transformPath(d, { scale: s(1) }), { fill: true }), ...ground], { origin: p(12, 21) }),
    };
  },
});
