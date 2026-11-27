import { circle, defineIcon, dot, line, part, path, polygon, polyline, transformPath, type Ctx } from '@castalia/dsl';

/**
 * The USB trident (UI units, centrelines), upright on the centre line. A ring r 2.5 at the foot (y 18.5), the
 * stem rising from it to a small arrowhead at the top. Two arms leave the stem at different heights, splay wide on
 * a diagonal and turn upright with a soft joint (reach 1.5): the left (lower) one ends in a round dot, the right
 * (higher) one in a small pillow square (sides bowed a touch, the house soft form). The three tips are drawn small
 * enough that the stroke fills them, so they read as solid tips against the open ring.
 */
export const USB = {
  ring: { y: 18.5, r: 2.5 },
  head: { apex: 3, base: 5.25, half: 1.25 },
  left: { from: 14.75, x: 5.75, elbow: 11.25, top: 8 },
  right: { from: 11.75, x: 18.25, elbow: 8.5, top: 6 },
  dot: 1.6,
  /** At 16 the dot grows with the stroke so it still reads wider than its arm and matches the square. */
  dot16: 1.9,
  tip: 1.5,
  bow: 0.15,
} as const;

/** USB: the trident symbol. A mark, so a glyph with no solid. */
export default defineIcon({
  id: 'usb',
  tier: 'standard',
  glyph: true,
  tags: ['port', 'connector', 'cable', 'flash drive', 'peripheral', 'data'],
  category: 'devices',
  parts: ({ p, s, stroke }: Ctx) => {
    const { ring, head, left, right, tip } = USB;
    /** The square tip: a pillow square (sides bowed by `bow`) so small the stroke fills it. */
    const pillow = (cx: number, cy: number) => {
      const h = tip / 2;
      const b = USB.bow;
      const d = `M${cx - h} ${cy - h}Q${cx} ${cy - h - b} ${cx + h} ${cy - h}Q${cx + h + b} ${cy} ${cx + h} ${cy + h}` +
        `Q${cx} ${cy + h + b} ${cx - h} ${cy + h}Q${cx - h - b} ${cy} ${cx - h} ${cy - h}Z`;
      return path(transformPath(d, { scale: s(1) }));
    };
    return {
      stem: part([
        circle(p(12, ring.y), s(ring.r)),
        line(p(12, ring.y - ring.r), p(12, head.base)),
        polygon([
          [...p(12, head.apex), s(0)],
          [...p(12 + head.half, head.base), s(0)],
          [...p(12 - head.half, head.base), s(0)],
        ]),
      ]),
      left: part([
        polyline([p(12, left.from), [...p(left.x, left.elbow), s(1.5)], p(left.x, left.top)]),
        dot(p(left.x, left.top), s(stroke / s(1) > 2 ? USB.dot16 : USB.dot)),
      ]),
      right: part([
        polyline([p(12, right.from), [...p(right.x, right.elbow), s(1.5)], p(right.x, right.top)]),
        pillow(right.x, right.top),
      ]),
    };
  },
});
