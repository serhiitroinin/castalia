import { defineIcon, line, part, polygon, type Ctx, type Element } from '@castalia/dsl';

/**
 * The pushpin (UI units, centrelines): a cap `cap` wide at the top, the body drawing in to a waist and flaring out
 * into the wide collar at `collar`, and the needle hanging from the collar's middle down to `tip`.
 */
export const PUSHPIN = { x: 12, top: 2.75, cap: 3.75, waist: [2.5, 9.5], collar: [6.75, 14.75], tip: 21.25 } as const;

/** The pushpin's head (cap, waist and collar as one soft outline; `fill` in solid) and its needle. */
export function pushpinElements({ p, s }: Ctx, { fill = false } = {}): Element[] {
  const { x, top, cap, waist, collar, tip } = PUSHPIN;
  const [ww, wy] = waist;
  const [cw, cy] = collar;
  return [
    polygon(
      [
        [...p(x - cap, top), s(1.5)],
        [...p(x + cap, top), s(1.5)],
        [...p(x + ww, wy), s(1.5)],
        [...p(x + cw, cy), s(1.5)],
        [...p(x - cw, cy), s(1.5)],
        [...p(x - ww, wy), s(1.5)],
      ],
      fill ? { fill: true } : {},
    ),
    line(p(x, cy), p(x, tip)),
  ];
}

/**
 * Pin: an upright pushpin (thumbtack), not a map marker (that is map-pin): a cap, a waisted body flaring into a wide
 * collar, and a needle. Solid: the head fills, the needle stays a line.
 */
export default defineIcon({
  id: 'pin',
  tier: 'standard',
  tags: ['pushpin', 'thumbtack', 'pinned', 'attach', 'keep', 'sticky'],
  category: 'maps',
  solid: true,
  parts: (ctx) => ({ pin: part(pushpinElements(ctx, { fill: true }), { origin: ctx.p(PUSHPIN.x, PUSHPIN.tip) }) }),
});
