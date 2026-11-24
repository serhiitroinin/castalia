import { circle, defineIcon, dot, part, polygon, polyline } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/**
 * Info: a round body on the 20 circle keyline (ink 2..22, like clock), and a lowercase i on the
 * 11.25 column: a dot (r 1.5) over a stem with a short flag to the left at its top. The flag makes
 * the mark an i, not an l or an exclamation mark, at 16px, and turns the stem's top into a
 * right-angle joint: the compiler mitres it, so the i carries the house's one sharp top-right
 * corner. The whole i sits 1.5 (one pixel at 16px) lower than it used to, so the dot no longer
 * crowds the rim and the mark balances on the circle's optical centre: the dot is centred on the
 * 9.0 pixel edge (r 1.5), so at 16px it fills two whole rows; the flag sits exactly the 1.5 ink gap
 * below it (centreline 12.875, top ink edge on the 12.0 pixel edge), so the two never fuse, and the
 * stem stays short (to 17.625, two clear pixels above the rim) so the dot reads large. Solid:
 * filled disc with the same i cut out (no signature). Reveal draws the body.
 */
const V = { R: 9.125, dy: 9, dr: 1.5, top: 12.875, bottom: 17.625, flag: 1.5 } as const;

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
