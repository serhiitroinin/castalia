import { defineIcon, line, part, polygon, polyline } from '@castalia/dsl';

/**
 * Lightning bolt in the upper left: a zig-zag with soft corners (reach 1.2, 2 at the points), its lower
 * point at the bottom left so the bottom right stays clear for the letter.
 */
const BOLT: [number, number, number][] = [
  [12.25, 2.75, 1.2],
  [3.5, 12.75, 1.2],
  [9, 12.75, 1.2],
  [7.25, 21, 2],
  [15.25, 9.75, 1.2],
  [9.75, 9.75, 1.2],
];

/** The letter A in the bottom-right badge corner: apex (18.25, 13), feet 5 apart on y 20.5. */
const A = { apex: [18.25, 13], left: [15.75, 20.5], right: [20.75, 20.5], bar: 18 } as const;

/**
 * Auto flash: a lightning bolt with a small "A" (automatic) in the bottom right, more than two 16px
 * strokes clear of the bolt. No solid.
 */
export default defineIcon({
  id: 'auto-flash',
  tier: 'standard',
  tags: ['flash', 'automatic', 'camera', 'bolt', 'lightning', 'photo'],
  category: 'media',
  parts: ({ p, s }) => {
    const across = (y: number) => {
      const t = (A.left[1] - y) / (A.left[1] - A.apex[1]);
      return [A.left[0] + t * (A.apex[0] - A.left[0]), A.right[0] - t * (A.right[0] - A.apex[0])] as const;
    };
    const [bl, br] = across(A.bar);
    return {
      bolt: part([polygon(BOLT.map(([x, y, r]) => [...p(x, y), s(r)] as [number, number, number]))]),
      letter: part([
        polyline([p(A.left[0], A.left[1]), [...p(A.apex[0], A.apex[1]), s(1.2)], p(A.right[0], A.right[1])]),
        line(p(bl, A.bar), p(br, A.bar)),
      ]),
    };
  },
});
