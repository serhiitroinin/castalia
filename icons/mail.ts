import { container, defineIcon, part, polygon, polyline, roundedRect } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Envelope: landscape body with a straight-sided V flap that dips to 14.25 with a crisp point
 * (no rounded apex, so it cannot read as a smile at 16px). The flap meets the sides on the straight wall
 * below the corner arcs, so the joins stay clean T-joints at 16px and clear of the signature corner.
 */
export default defineIcon({
  id: 'mail',
  tier: 'lean',
  tags: ['email', 'envelope', 'message', 'inbox', 'send'],
  category: 'communication',
  solid: true,
  parts: ({ p, s, r, solid }) =>
    solid
      ? {
          // Solid: filled body, the flap cut as a 1.75 V that stops short of the sides.
          envelope: part([
            container(roundedRect(s(3.75), s(5.25), s(16.5), s(13.5), r.outer, { fill: true })),
            polygon(
              [
                [...p(5.25, 8.125), r.detail],
                [...p(12, 12.4), r.detail],
                [...p(18.75, 8.125), r.detail],
                [...p(18.75, 10.2), r.detail],
                [...p(12, 14.475), r.detail],
                [...p(5.25, 10.2), r.detail],
              ],
              { hole: true },
            ),
          ]),
        }
      : {
          envelope: container(roundedRect(s(3.75), s(5.25), s(16.5), s(13.5), r.outer)),
          flap: polyline([p(3.75, 8.25), p(12, 14.25), p(20.25, 8.25)], {
            gap: { at: p(20.25, 8.25), mode: 'meet', priority: 1 },
          }),
        },
  motion: { recipes: [pop(['envelope', 'flap'], 'state', 'arrive')] },
});
