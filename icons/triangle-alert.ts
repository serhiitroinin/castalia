import { circle, defineIcon, dot, line, part, polygon, roundedRect } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/** Warning: rounded triangle on a pixel-row base, exclamation on the axis. Solid: filled, mark cut out. Reveal draws it. */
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
          [...p(12, 2.375), r.inner],
          [...p(22.25, 20.25), r.inner],
          [...p(1.75, 20.25), r.inner],
        ],
        { fill: true },
      ),
    ),
    mark: part(
      solid
        ? [roundedRect(s(ax - 0.875), s(8.125), s(1.75), s(5.5), r.detail, { hole: true }), circle(p(ax, 16.5), s(1.25), { hole: true })]
        : [line(p(ax, 9), p(ax, 12.75)), dot(p(ax, 16.5), s(1.125))],
    ),
    };
  },
  motion: { recipes: [drawOn(['triangle', 'mark'])] },
});
