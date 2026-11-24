import { container, defineIcon, part, polygon, polyline, roundedRect } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Envelope: landscape body with a straight-sided V flap that dips to 14.25 with a crisp point
 * (no rounded apex, so it cannot read as a smile at 16px). Both flap legs leave the walls at 8.25,
 * three units under the top edge: on the right that is exactly the lower end of the 3-unit
 * signature cut, so the cut and the flap share one vertex instead of crowding a second join half a
 * unit below it, and the two legs start at the same inset so the V stays symmetric at 16px. At 8.25
 * the flap blocks the 4.5 step at UI; Display lifts the join to 7.65 (s → 15.3), the end of its
 * middle 4.8 step, so both sizes take the middle step and share the vertex.
 */
export default defineIcon({
  id: 'mail',
  tier: 'lean',
  tags: ['email', 'envelope', 'message', 'inbox', 'send'],
  category: 'communication',
  solid: true,
  parts: ({ p, s, r, solid, display }) => {
    // The flap meets the walls at the lower end of the cut: 3 at UI, 4.8 (2.4 UI units) at Display.
    const fy = display ? 7.65 : 8.25;
    return solid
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
          flap: polyline([p(3.75, fy), p(12, 14.25), p(20.25, fy)], {
            gap: { at: p(20.25, fy), mode: 'meet', priority: 1 },
          }),
        };
  },
  motion: { recipes: [pop(['envelope', 'flap'], 'state', 'arrive')] },
});
