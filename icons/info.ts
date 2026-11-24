import { circle, defineIcon, dot, line, part, roundedRect } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/**
 * Info: a round body on the 20 circle keyline (ink 2..22, like clock and globe), a stem
 * (11–17) and a dot (r 1.375) on the 11.25 column. The dot sits exactly the 1.5 ink gap above
 * the stem's squared top, so the two never fuse at 16px, and the mark is centred in the body
 * with a hair more air below than above. The circle has no terminal, so the signature is the
 * stem's top: a square end under a round dot. Solid: filled disc, mark cut out (no signature).
 * Reveal draws the body.
 */
const V = { R: 9.125, dy: 7.25, dr: 1.375, top: 11, bottom: 17 } as const;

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
      ring: part(circle(p(12, 12), s(V.R), { fill: true })),
      mark: part(
        solid
          ? [
              roundedRect(s(ax - 0.875), s(V.top - 0.875), s(1.75), s(V.bottom - V.top + 1.75), r.detail, { hole: true }),
              circle(p(ax, V.dy), s(V.dr), { hole: true }),
            ]
          : [line(p(ax, V.top), p(ax, V.bottom), { signature: p(ax, V.top) }), dot(p(ax, V.dy), s(V.dr))],
      ),
    };
  },
  motion: { recipes: [drawOn(['ring', 'mark'])] },
});
