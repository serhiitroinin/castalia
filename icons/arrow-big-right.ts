import { defineIcon, part, polygon, type Ctx } from '@castalia/dsl';

type Pt = readonly [number, number];

/** Turn a UI-unit point by a multiple of 90° (clockwise on screen) about (12, 12). */
const turnPt = ([x, y]: Pt, deg: 0 | 90 | 180 | 270): [number, number] => {
  const [dx, dy] = [x - 12, y - 12];
  if (deg === 90) return [12 - dy, 12 + dx];
  if (deg === 180) return [12 - dx, 12 - dy];
  if (deg === 270) return [12 + dy, 12 - dx];
  return [x, y];
};

/**
 * Block arrow, pointing right, in UI units with squircle reaches: a shaft 7 tall (y 8.5–15.5) from
 * x 3.5, head from x 12.5 with arrow-right's 45° sides meeting at a soft tip at 20.5 (reach 3.5) (16 tall). Centred:
 * the head's mass balances the long shaft.
 */
const BIG: readonly (readonly [number, number, number])[] = [
  [3.5, 8.5, 1.5],
  [12.5, 8.5, 1.2],
  [12.5, 4, 2],
  [20.5, 12, 3.5],
  [12.5, 20, 2],
  [12.5, 15.5, 1.2],
  [3.5, 15.5, 1.5],
];

/** The block arrow turned by `deg` (90 = down, 180 = left, 270 = up). */
export function bigArrow({ p, s }: Ctx, deg: 0 | 90 | 180 | 270) {
  return [polygon(BIG.map(([x, y, r]) => [...p(...turnPt([x, y], deg)), s(r)] as [number, number, number]))];
}

/** Outlined block arrow: wide shaft, 45° head, soft corners. A direction glyph: no solid. */
export default defineIcon({
  id: 'arrow-big-right',
  tier: 'lean',
  glyph: true,
  tags: ['forward', 'next', 'right', 'bold', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({ arrow: part(bigArrow(ctx, 0)) }),
});
