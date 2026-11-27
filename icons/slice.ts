import { defineIcon, part, polygon } from '@castalia/dsl';

/** The square before the cut (UI units, centrelines): left, top and side. The cut runs along its rising diagonal. */
const LEFT = 3;
const TOP = 5.25;
const SIDE = 15.5;
/** How far the upper-left half has slid up and right along the cut, in x and in y. */
const SLIDE = 2.25;

/**
 * Slice: a square cut along its rising diagonal into two triangles, the cut opened into a channel (a stroke of ink
 * plus a stroke of air, centre to centre either side of the diagonal) and the upper-left half slid up and right
 * along it, so its edges no longer line up with the lower half's: one shape sliced through and the pieces offset,
 * not two triangles placed side by side. Square corners keep the inner reach, the sharp ends the joint reach. No solid.
 */
export default defineIcon({
  id: 'slice',
  tier: 'standard',
  tags: ['slice tool', 'cut', 'split', 'divide', 'sliced', 'export slice'],
  category: 'design',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    const v = (x: number, y: number, r: number) => [...p(x, y), s(r)] as [number, number, number];
    const right = LEFT + SIDE;
    const bottom = TOP + SIDE;
    const diag = LEFT + bottom; // x + y on the cut
    const half = k * Math.SQRT2 + 0.25; // each long side's offset from the diagonal, in x + y (a little over, for pixel snapping)
    const near = diag - half;
    const far = diag + half;
    const [dx, dy] = [SLIDE, -SLIDE];
    return {
      upper: part([polygon([v(LEFT + dx, TOP + dy, 2), v(near - TOP + dx, TOP + dy, 1.2), v(LEFT + dx, near - LEFT + dy, 1.2)])]),
      lower: part([polygon([v(right, bottom, 2), v(far - bottom, bottom, 1.2), v(right, far - right, 1.2)])]),
    };
  },
});
