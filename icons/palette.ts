import { circle, defineIcon, dot, part, polarPoints, smoothClosed, type Ctx, type Element } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/** The palette board's centre and radius (UI units, centreline), and the thumb hole (at 16 a little larger and further in, radius 2.25 about (15.5, 12), so it stays open). */
const C = [12, 12] as const;
const R = 9.25;
const THUMB = { c: [16, 11.75] as const, r: 1.75 };
/** The paint wells: three dots round the upper left of the board. */
const WELLS = [
  [7.5, 13],
  [8.25, 8.25],
  [12.75, 6.75],
] as const;

/**
 * The board: a round palette with a soft notch bitten into its lower right edge (at 150°, depth 3.75), so it reads
 * as an artist's palette, not a plate.
 */
function board({ p, s }: Ctx, fill: boolean): Element {
  const r = (t: number) => {
    let d = t - (5 * Math.PI) / 6;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    return R - 3.75 * Math.exp(-((d / 0.32) ** 2));
  };
  return smoothClosed(polarPoints(p(...C), (t) => s(r(t)), 96), { fill });
}

/**
 * Palette: an artist's palette, a round board with a notch at lower right, the thumb hole above it and three paint
 * wells round the upper left. Solid: the board fills, thumb hole and wells cut out. Hover: the palette tilts.
 */
export default defineIcon({
  id: 'palette',
  tier: 'standard',
  tags: ['colors', 'color palette', 'paint', 'art', 'theme', 'artist'],
  category: 'design',
  solid: true,
  parts: (ctx) => {
    const { p, s, stroke, solid } = ctx;
    const k = stroke / s(1);
    const dr = k > 2 ? 1.5 : 1.25;
    return {
      palette: part(
        [
          board(ctx, solid),
          k > 2 ? circle(p(15.5, 12), s(2.25), { knock: solid }) : circle(p(...THUMB.c), s(THUMB.r), { knock: solid }),
          ...WELLS.map(([x, y]) => dot(p(x, y), s(dr), { knock: solid })),
        ],
        { origin: p(...C) },
      ),
    };
  },
  motion: { recipes: [wiggle('palette')] },
});
