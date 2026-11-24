import { circle, defineIcon, dot, part, polygon, polyline } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/**
 * Info: a round body on the 20 circle keyline (ink 2..22, like clock), and a lowercase i on the
 * 11.25 column: a dot (r 1.5) over a stem with a short flag to the left at its top. The flag makes
 * the mark an i, not an l or an exclamation mark, at 16px, and turns the stem's top into a
 * right-angle joint: the compiler mitres it, so the i carries the house's one sharp top-right
 * corner. The dot is centred on the 7.5 pixel edge, so at 16px it fills two whole rows; the flag
 * sits exactly the 1.5 ink gap below it (centreline 11.375, top ink edge on the 10.5 pixel edge),
 * so the two never fuse, and the stem stays short (to 16.875) so the dot reads large. Solid:
 * filled disc with the same i cut out (no signature). Reveal draws the body.
 */
const V = { R: 9.125, dy: 7.5, dr: 1.5, top: 11.375, bottom: 16.875, flag: 1.5 } as const;

export default defineIcon({
  id: 'info',
  tier: 'lean',
  tags: ['information', 'about', 'help', 'details', 'tooltip'],
  category: 'status',
  solid: true,
  parts: ({ p, s, r, solid, display }) => {
    // Rule 3: the mark's stem sits on the 11.25 pixel column at UI sizes; Display keeps the true axis.
    const ax = display ? 12 : 11.25;
    const fx = ax - V.flag;
    const w = 0.875;
    return {
      ring: part(circle(p(12, 12), s(V.R), { fill: true })),
      mark: part(
        solid
          ? [
              polygon(
                [
                  [...p(fx - w, V.top - w), r.detail],
                  p(ax + w, V.top - w),
                  [...p(ax + w, V.bottom + w), r.detail],
                  [...p(ax - w, V.bottom + w), r.detail],
                  p(ax - w, V.top + w),
                  [...p(fx - w, V.top + w), r.detail],
                ],
                { hole: true },
              ),
              circle(p(ax, V.dy), s(V.dr), { hole: true }),
            ]
          : [polyline([p(fx, V.top), p(ax, V.top), p(ax, V.bottom)]), dot(p(ax, V.dy), s(V.dr))],
      ),
    };
  },
  motion: { recipes: [drawOn(['ring', 'mark'])] },
});
