import { defineIcon, line, part, polygon, type Ctx, type Vec } from '@castalia/dsl';

/**
 * Highlighter (UI units, centrelines), drawn level and pointing left, then turned 45° anticlockwise about its
 * centre (as pencil and eraser), the centre landing at (11.5, 12.25) to balance the nib: a fat body
 * x 10.5–21 × 7.25–16.75 (back corners reach 2), tapering through a collar to a 5-wide neck at x 7.5, and a
 * chisel nib whose end is cut on a slant (from 2.75 at the bottom to 5 at the top). The body/collar seam is a
 * line across at x 10.5.
 */
const PEN = { back: 21, seam: 10.5, neck: 7.5, t: 7.25, b: 16.75, nt: 9.5, nb: 14.5, nib: [5, 2.75], reach: 2 } as const;
/** Where the level drawing's centre (12, 12) lands: left and down, against the body's weight. */
const AT: Vec = [11.5, 12.25];

/** A point of the level drawing turned 45° anticlockwise about the centre. */
function turn([x, y]: Vec): Vec {
  const [dx, dy] = [x - 12, y - 12];
  const c = Math.SQRT1_2;
  return [AT[0] + c * (dx + dy), AT[1] + c * (dy - dx)];
}

/** Highlighter: a slanted marker pen with a chisel nib. No solid. */
export default defineIcon({
  id: 'highlighter',
  tier: 'standard',
  tags: ['marker', 'pen', 'mark', 'emphasis', 'annotate', 'felt tip'],
  category: 'text-editing',
  parts: ({ p, s, r }: Ctx) => {
    const { back, seam, neck, t, b, nt, nb, nib, reach } = PEN;
    const q = (x: number, y: number): Vec => p(...turn([x, y]));
    return {
      pen: part(
        [
          polygon([
            [...q(back, t), s(reach)],
            [...q(back, b), s(reach)],
            [...q(seam, b), r.detail],
            [...q(neck, nb), r.detail],
            [...q(nib[1], nb), r.detail],
            [...q(nib[0], nt), r.detail],
            [...q(neck, nt), r.detail],
            [...q(seam, t), r.detail],
          ]),
          line(q(seam, t), q(seam, b)),
        ],
        { origin: p(...AT) },
      ),
    };
  },
});
