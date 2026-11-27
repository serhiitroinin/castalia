import { defineIcon, line, part, polygon, polyline, type Ctx, type Vec } from '@castalia/dsl';

/**
 * Highlight (UI units, centrelines): three lines of text with a highlighter laying a band behind the middle
 * one. The band's left end is cut on the chisel's slant (4.25 at the top, 2.25 at the bottom); its top edge
 * runs into the pen's side and its bottom edge into the nib face, so the band is ink trailing from the marker,
 * never a closed box. The pen is drawn level and pointing left (slanted nib face, a short taper, the body),
 * then turned 45° as in highlighter, nib tip at NIB. Rows sit on the 16px snap grid, 4.5 apart
 * (2.625 / 7.125 / 11.625 / 16.125 / 20.625).
 */
const BAND = { t: 7.125, b: 16.125, l: [4.25, 2.25] } as const;
/** Level pen, nib tip at the origin: nib face, shoulder, back end, half-widths. */
const PEN = { face: [1, 0], half: 1.75, shoulder: 3, back: 10.25, body: 2.75 } as const;
/**
 * The nib tip. Its lower corner (level (0, half)) sits `DROP` below the band's bottom edge, so the edge meets
 * the nib face and the two never snap onto the same pixel row.
 */
const DROP = 0.5;
const NIB: Vec = [12, BAND.b + DROP - Math.SQRT1_2 * PEN.half];
const MARKED = { y: 11.625, x0: 6.25, x1: 9.25 } as const;
const ABOVE = { y: 2.625, x0: 3, x1: 12 } as const;
const BELOW = { y: 20.625, x0: 3, x1: 18 } as const;

/** A point of the level pen turned 45° anticlockwise, nib tip landing on NIB (as highlighter's turn). */
function turn([x, y]: Vec): Vec {
  const c = Math.SQRT1_2;
  return [NIB[0] + c * (x + y), NIB[1] + c * (y - x)];
}

/** Highlight: a marker laying a band behind the middle of three text lines. No solid. */
export default defineIcon({
  id: 'highlight',
  tier: 'standard',
  tags: ['mark', 'emphasis', 'text', 'marker', 'annotate', 'select'],
  category: 'text-editing',
  parts: ({ p, s, r }: Ctx) => {
    const q = (x: number, y: number): Vec => p(...turn([x, y]));
    const { face, half, shoulder, back, body } = PEN;
    // The band's top edge runs into the pen's upper side (level y = -body), where it crosses y = BAND.t.
    const c = Math.SQRT1_2;
    const along = (NIB[1] - BAND.t) / c - body;
    const topEnd = turn([along, -body])[0];
    // The bottom edge stops on the nib face, DROP above its lower corner.
    const [fx0, fy0] = turn([face[1], half]);
    const [fx1, fy1] = turn([face[0], -half]);
    const bottomEnd = fx0 + ((fx1 - fx0) * DROP) / (fy0 - fy1);
    return {
      band: part([
        polyline([
          [...p(topEnd, BAND.t), 0],
          [...p(BAND.l[0], BAND.t), s(1.2)],
          [...p(BAND.l[1], BAND.b), s(1.2)],
          [...p(bottomEnd, BAND.b), 0],
        ]),
      ]),
      pen: part([
        polygon([
          [...q(face[0], -half), r.detail],
          [...q(face[1], half), r.detail],
          [...q(shoulder, body), r.detail],
          [...q(back, body), s(1.5)],
          [...q(back, -body), s(1.5)],
          [...q(shoulder, -body), r.detail],
        ]),
      ]),
      text: part([
        line(p(MARKED.x0, MARKED.y), p(MARKED.x1, MARKED.y)),
        line(p(ABOVE.x0, ABOVE.y), p(ABOVE.x1, ABOVE.y)),
        line(p(BELOW.x0, BELOW.y), p(BELOW.x1, BELOW.y)),
      ]),
    };
  },
});
