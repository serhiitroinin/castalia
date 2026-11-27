import { defineIcon, part, polygon, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';

/**
 * The range (UI units, centrelines): a tall peak left of centre and a lower one behind it on the right, standing
 * on a base at `base`. The valley between them lies on the tall peak's right flank. Peaks are softened (2 and
 * 1.5), the base corners take a small joint (1.5), so the silhouette is one soft outline, not a sawtooth.
 */
export const RANGE = {
  base: 19.75,
  l: 2.75,
  r: 21.25,
  peak: [9.75, 4.25] as Vec,
  valley: [13.5, 12.5] as Vec,
  small: [16.75, 8.75] as Vec,
} as const;

/** The range's outline: one closed squircle polygon; `fill` in solid. */
export function mountainOutline({ p, s }: Ctx, options: { fill?: boolean } = {}): Element {
  const { base, l, r, peak, valley, small } = RANGE;
  return polygon(
    [
      [...p(l, base), s(1.5)],
      [...p(...peak), s(2)],
      [...p(...valley), s(1.5)],
      [...p(...small), s(1.5)],
      [...p(r, base), s(1.5)],
    ],
    options,
  );
}

/** x on the tall peak's left (`side` -1) or right (+1) flank at height `y`. */
const flank = (side: -1 | 1, y: number): number => {
  const { base, l, peak } = RANGE;
  return peak[0] + side * (peak[0] - l) * ((y - peak[1]) / (base - peak[1]));
};

/**
 * The snow line on the tall peak, from 20: flank to flank with a soft dip in the middle, so the cap reads as
 * snow. Knocked out of the filled range in solid.
 */
export function snowLine({ p, s, solid }: Ctx): Element {
  const y = 9.75;
  const [x] = RANGE.peak;
  return polyline([p(flank(-1, y), y), [...p(x, y + 1.75), s(1.5)], p(flank(1, y + 0.75), y + 0.75)], {
    knock: solid,
    min: 20,
  });
}

/**
 * Mountain: a tall soft peak with a lower one behind it on the right, on a flat base; from 20 a snow line
 * across the tall peak. The shared peak for other mountain icons. Solid: the range fills, the snow line is cut
 * out.
 */
export default defineIcon({
  id: 'mountain',
  tier: 'rich',
  tags: ['peak', 'hill', 'hiking', 'climb', 'landscape', 'outdoors'],
  category: 'maps',
  solid: true,
  parts: (ctx) => ({
    range: part([mountainOutline(ctx, { fill: true }), snowLine(ctx)]),
  }),
});
