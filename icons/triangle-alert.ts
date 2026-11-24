import { circle, defineIcon, dot, line, part, polygon, roundedRect } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/**
 * Warning: a triangle with small (r.detail) corners, like `play`, so the warning reads pointed
 * rather than soft. Its base sits on the 18.75 pixel row, not 20.25: a triangle carries its weight
 * low, and lifting it puts the ink centre on the grid centre. The exclamation stem (8.625–10.875, the
 * 11.25 column) stays clear of the inner apex and has a squared top, the signature. The dot sits
 * on the 14.25 pixel row, the 1.5 ink gap below the stem and 2.5 clear above the base, so it is one
 * crisp pixel at 16px instead of a grey smear on the base. Solid: filled, mark cut out. Reveal draws it.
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
          : [line(p(ax, V.top), p(ax, V.bottom)), dot(p(ax, V.dy), s(1.125))],
      ),
    };
  },
  motion: { recipes: [drawOn(['triangle', 'mark'])] },
});
