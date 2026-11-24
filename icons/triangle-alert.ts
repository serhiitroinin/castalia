import { circle, defineIcon, dot, line, part, polygon, roundedRect } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/**
 * Warning: a triangle with small (r.detail) corners, like `play`, so the warning reads pointed
 * rather than soft. Its base sits on the 18.75 pixel row, not 20.25: a triangle carries its weight
 * low, and lifting it puts the ink centre on the grid centre. The exclamation stem (8.625–10.875, the
 * 11.25 column) stays clear of the inner apex and has a squared top, the signature. The dot (r 0.875,
 * the stem's own half-width, so it weighs the same as the stem instead of reading as a heavy ball at
 * 48px) sits on the 14.25 pixel row: 1.625 clear below the stem and 2.75 above the base, so at 16px
 * it is one crisp pixel with a clear row on each side, never merging into the stem or the base. Solid: filled, mark cut out. Reveal draws it.
 */
const V = { apex: 2.375, half: 9.75, base: 18.75, top: 8.625, bottom: 10.875, dy: 14.25 } as const;

export default defineIcon({
  id: 'triangle-alert',
  tier: 'lean',
  tags: ['warning', 'alert', 'caution', 'danger', 'error'],
  category: 'status',
  solid: true,
  parts: ({ p, s, r, solid, display }) => {
    // Rule 3: the mark's stem sits on the 11.25 pixel column at UI sizes; Display keeps the true axis.
    const ax = display ? 12 : 11.25;
    return {
      triangle: part(
        polygon(
          [
            [...p(12, V.apex), r.detail],
            [...p(12 + V.half, V.base), r.detail],
            [...p(12 - V.half, V.base), r.detail],
          ],
          { fill: true },
        ),
      ),
      mark: part(
        solid
          ? [
              roundedRect(s(ax - 0.875), s(V.top - 0.875), s(1.75), s(V.bottom - V.top + 1.75), r.detail, { hole: true }),
              circle(p(ax, V.dy), s(1.25), { hole: true }),
            ]
          : [line(p(ax, V.top), p(ax, V.bottom)), dot(p(ax, V.dy), s(0.875))],
      ),
    };
  },
  motion: { recipes: [drawOn(['triangle', 'mark'])] },
});
