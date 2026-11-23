import { circle, defineIcon, dot, line, part, roundedRect } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/** Info: overshooting circle, a long stem (11.25–16.5) and a larger dot (r 1.25) on the centre column, so it reads as i, not !, at 16px. Solid: filled disc, mark cut out. Reveal draws the ring. */
export default defineIcon({
  id: 'info',
  tier: 'lean',
  tags: ['information', 'about', 'help', 'details', 'tooltip'],
  category: 'status',
  solid: true,
  parts: ({ p, s, r, solid, display }) => {
    // Rule 3: the mark's stem sits on the 11.25 pixel column at UI sizes; Display keeps the true axis.
    const ax = display ? 12 : 11.25;
    return {
    ring: part(circle(p(12, 12), s(9.125), { fill: true, overshoot: true })),
    mark: part(
      solid
        ? [roundedRect(s(ax - 0.875), s(10.375), s(1.75), s(7), r.detail, { hole: true }), circle(p(ax, 7.5), s(1.375), { hole: true })]
        : [line(p(ax, 11.25), p(ax, 16.5)), dot(p(ax, 7.5), s(1.25))],
    ),
    };
  },
  motion: { recipes: [drawOn(['ring', 'mark'])] },
});
