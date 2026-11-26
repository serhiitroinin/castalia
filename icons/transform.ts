import { defineIcon, part, path, roundedRect, type Ctx } from '@castalia/dsl';

/** Bounding box corners (centreline) and the handle squares sitting on them. */
const BOX = { lo: 5, hi: 19 } as const;
/** Handle: a 4 square on each corner (reach 1.2, the small-joint radius); 4.5 at 16px so its hole stays open. */
const handleSide = (k: number): number => (k > 2 ? 4.5 : 4);

/**
 * Transform: a free-transform box, its four edges running between square handles on the corners. The edges
 * are one element of four subpaths, so the drawing stays inside the standard budget. No solid.
 */
export default defineIcon({
  id: 'transform',
  tier: 'standard',
  tags: ['scale', 'resize', 'handles', 'bounding box', 'reshape', 'edit'],
  category: 'media',
  parts: ({ p, s, stroke }: Ctx) => {
    const h = handleSide(stroke / s(1)) / 2;
    const { lo, hi } = BOX;
    const seg = (a: readonly [number, number], b: readonly [number, number]) => `M${p(...a).join(' ')} L${p(...b).join(' ')}`;
    const handle = (x: number, y: number) => roundedRect(...p(x - h, y - h), s(2 * h), s(2 * h), s(1.2));
    return {
      edges: part([
        path(
          [
            seg([lo + h, lo], [hi - h, lo]),
            seg([hi, lo + h], [hi, hi - h]),
            seg([hi - h, hi], [lo + h, hi]),
            seg([lo, hi - h], [lo, lo + h]),
          ].join(' '),
        ),
      ]),
      handles: part([handle(lo, lo), handle(hi, lo), handle(hi, hi), handle(lo, hi)]),
    };
  },
});
