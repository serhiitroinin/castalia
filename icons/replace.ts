import { defineIcon, part, path, polyline, roundedRect, transformPath, type Ctx, type Element } from '@castalia/dsl';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * Replace: two small squircle boxes on the diagonal (top left, bottom right; reach 2) and, in the two free corners,
 * a bent arrow from each box to the other, running clockwise: across the top and down into the lower box, across
 * the bottom and up into the upper one. Each arrow turns its corner with a reach-2.5 arc and ends in an open
 * head (wings 2). At 16 the boxes shrink to 6 and the heads to 1.75 so every gap holds a full stroke. No solid.
 */
export default defineIcon({
  id: 'replace',
  tier: 'standard',
  tags: ['replace', 'swap', 'substitute', 'exchange', 'switch', 'change'],
  category: 'actions',
  parts: (ctx) => {
    const { p, s } = ctx;
    const small = is16(ctx);
    const box = small ? 6 : 6.5;
    const [lo, hi] = [3, 21];
    // The arrow (UI units, before the half-turn copy): starts `gap` right of box A at the box's mid line, runs
    // right, bends down at x = the centre of box B, and stops above box B.
    const midA = lo + box / 2;
    const midB = hi - box / 2;
    // Centreline gaps to the boxes: two strokes and a hair at each size.
    const k = ctx.stroke / s(1);
    const gap = small ? 4.5 : k > 1.6 ? 3.75 : 3.25;
    const start = lo + box + gap;
    const tip = hi - box - gap;
    const R = 2.5;
    const w = small ? 1.75 : 2;
    const arrow = (flip: boolean): Element[] => {
      const T = (x: number, y: number): [number, number] => (flip ? [24 - x, 24 - y] : [x, y]);
      const [sx, sy] = T(start, midA);
      const [cx, cy] = T(midB - R, midA);
      const [ex, ey] = T(midB, midA + R);
      const [tx, ty] = T(midB, tip);
      const sweep = 1;
      const d = `M${sx} ${sy}L${cx} ${cy}A${R} ${R} 0 0 ${sweep} ${ex} ${ey}L${tx} ${ty}`;
      const dir = flip ? 1 : -1; // wings trail back towards the bend
      return [
        path(transformPath(d, { scale: s(1) })),
        polyline([p(tx - w, ty + dir * w), p(tx, ty), p(tx + w, ty + dir * w)]),
      ];
    };
    return {
      boxes: part([
        roundedRect(...p(lo, lo), s(box), s(box), s(2)),
        roundedRect(...p(hi - box, hi - box), s(box), s(box), s(2)),
      ]),
      arrows: part([...arrow(false), ...arrow(true)], { origin: p(12, 12) }),
    };
  },
});
