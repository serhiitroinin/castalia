import { circle, defineIcon, dot, line, part, roundedRect } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/**
 * Info: a round body (rim on the 3.75/20.25 pixel lines), a stem (11.25–16.25) and a dot (r 1.25)
 * on the 11.25 column. The dot sits 1.6 above the stem so the two never fuse into one upright at
 * 16px, and the mark is centred in the body. The circle has no terminal, so the signature is the
 * stem's top. Solid: filled disc, mark cut out (no signature). Reveal draws the body.
 */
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
      ring: part(circle(p(12, 12), s(8.25), { fill: true })),
      mark: part(
        solid
          ? [roundedRect(s(ax - 0.875), s(10.375), s(1.75), s(6.75), r.detail, { hole: true }), circle(p(ax, 7.5), s(1.375), { hole: true })]
          : [line(p(ax, 11.25), p(ax, 16.25), { signature: p(ax, 11.25) }), dot(p(ax, 7.5), s(1.25))],
      ),
    };
  },
  motion: { recipes: [drawOn(['ring', 'mark'])] },
});
