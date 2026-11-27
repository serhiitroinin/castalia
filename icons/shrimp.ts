import { defineIcon, dot, geometry as G, part, path, transformPath, type Ctx } from '@castalia/dsl';

/**
 * The shrimp (UI units, centrelines), curled into a reversed C that opens to the left:
 * - Back: an arc of radius 8.5 about `C`, from the head (upper left, -120°) round the right to the tail (lower
 *   left, 105°). 0° = east, clockwise on screen.
 * - Belly: runs inside the back, the body tapering from 4.75 thick at the head to 3 at the tail, so it
 *   reads as an animal rather than an even ring.
 * - Head: a domed carapace ending in a pointed snout facing down-left; two long feelers sweep out of it, one up
 *   into the top-left corner and one down into the curl's mouth.
 * - Tail: a fan of two splayed lobes flicked forward from the narrow tail end.
 * - Segment lines cross the body at `SEGS`. No legs: inside the curl they read as extra segment lines and under
 *   the head they merge, at 20px and even at 24.
 */
const C = [12.75, 12.25] as const;
const R = 8.5;
const HEAD = -120;
const TAIL = 105;
/** Segment angles: four from 20px, three at 16 (the middle pair merges into one). */
const SEGS = [-62, -22, 22, 64] as const;
const SEGS_16 = [-55, 0, 55] as const;

/** Two feelers from the snout: one sweeping up into the top-left corner, one down into the curl's mouth. */
const FEELERS = 'M5.25 8.5C3.5 7.25 2.5 5.25 2.75 2.5M5 9.25C3.25 10.25 2.25 12 2.25 15';

type Pt = readonly [number, number];

const rad = (deg: number) => (deg * Math.PI) / 180;
const on = (r: number, deg: number): Pt => [C[0] + r * Math.cos(rad(deg)), C[1] + r * Math.sin(rad(deg))];
const xy = (q: Pt) => `${G.fmt(q[0])} ${G.fmt(q[1])}`;
/**
 * The belly: an arc of a circle shifted down-right from `C`, so the body tapers from 4.75 thick at the head to 3 at
 * the tail in one smooth curve.
 */
const CI = [C[0] + 1.025 * Math.cos(rad(60)), C[1] + 1.025 * Math.sin(rad(60))] as const;
const RI = 4.775;
const belly = (deg: number): Pt => [CI[0] + RI * Math.cos(rad(deg)), CI[1] + RI * Math.sin(rad(deg))];
/** Forward (towards the snout, for the head) and away from the tail end, as unit vectors. */
const tangent = (deg: number): Pt => [-Math.sin(rad(deg)), Math.cos(rad(deg))];
const outward = (deg: number): Pt => [Math.cos(rad(deg)), Math.sin(rad(deg))];
const move = (q: Pt, d: Pt, k: number): Pt => [q[0] + d[0] * k, q[1] + d[1] * k];

function bodyD(): string {
  const [ho, hi, to, ti] = [on(R, HEAD), belly(HEAD), on(R, TAIL), belly(TAIL)];
  // At the head the body runs on anticlockwise, so "forward" is minus the clockwise tangent.
  const fh: Pt = move([0, 0], tangent(HEAD), -1);
  const nh = outward(HEAD);
  const hm: Pt = G.lerp(ho, hi, 0.5);
  const snout = move(move(hm, fh, 4.75), nh, 0.75);
  // The tail fan: two lobes splayed either side of the tail's line, a notch between them.
  const ft = tangent(TAIL);
  const nt = outward(TAIL);
  const tm: Pt = G.lerp(to, ti, 0.5);
  const lobeA = move(move(tm, ft, 4), nt, 2.5);
  const notch = move(tm, ft, 2.25);
  const lobeB = move(move(tm, ft, 4), nt, -2.75);
  return [
    `M${xy(ho)}`,
    `A${R} ${R} 0 1 1 ${xy(to)}`,
    `Q${xy(move(to, ft, 2))} ${xy(lobeA)}`,
    `L${xy(notch)}L${xy(lobeB)}`,
    `Q${xy(move(ti, ft, 1.5))} ${xy(ti)}`,
    `A${RI} ${RI} 0 1 0 ${xy(hi)}`,
    // The head: underside out to the snout, then the domed carapace back over to the back.
    `Q${xy(move(hi, fh, 2.5))} ${xy(snout)}`,
    `C${xy(move(snout, fh, -1.5))} ${xy(move(ho, fh, 3))} ${xy(ho)}Z`,
  ].join('');
}

/**
 * Shrimp: a shrimp curled into a reversed C, the back marked into segments, a pointed head with two long sweeping
 * feelers and a fanned tail; a dot eye from 20px. 16px keeps three segments, spaced wider.
 * No solid.
 */
export default defineIcon({
  id: 'shrimp',
  tier: 'standard',
  tags: ['prawn', 'seafood', 'crustacean', 'sea', 'animal', 'shellfish'],
  category: 'nature',
  parts: ({ p, s, stroke }: Ctx) => {
    const small = stroke / s(1) > 2;
    const T = (d: string) => transformPath(d, { scale: s(1) });
    // The segment lines go in one path, so the icon stays inside the standard detail budget.
    const segD = (deg: number) => `M${xy(belly(deg))}L${xy(on(R, deg))}`;
    const eye: Pt = [8.25, 7.25];
    return {
      body: part([
        path(T(bodyD())),
        path(T((small ? SEGS_16 : SEGS).map(segD).join(''))),
        dot(p(...eye), undefined, { min: 20 }),
      ]),
      feeler: part([path(T(FEELERS))], {
        origin: p(5, 8.75),
      }),
    };
  },
});
