import { circle, container, defineIcon, dot, part, polygon, polyline, roundedRect } from '@castalia/dsl';

/**
 * Picture: square frame, sun, one hill. The hill lands on the bottom edge clear of the left corner
 * and on the right wall above the corner arc, so no wedge forms; the sun keeps a 1.5 gap to the frame.
 */
export default defineIcon({
  id: 'image',
  tier: 'standard',
  tags: ['picture', 'photo', 'media', 'gallery'],
  category: 'media',
  solid: true,
  parts: ({ p, s, r, solid, display }) =>
    solid
      ? {
          // Solid: filled frame; sun and hill cut out, the hill kept clear of the frame edge.
          frame: part([
            container(roundedRect(s(3.75), s(3.75), s(16.5), s(16.5), r.outer, { fill: true })),
            circle(p(9.375, 9.375), s(2.25), { hole: true }),
            polygon(
              [
                [...p(6.5, 18.25), r.detail],
                [...p(14.25, 10.75), r.inner],
                [...p(18.25, 13), r.detail],
                [...p(18.25, 18.25), r.detail],
              ],
              { hole: true },
            ),
          ]),
        }
      : {
          frame: container(roundedRect(s(3.75), s(3.75), s(16.5), s(16.5), r.outer)),
          // UI: a filled sun stays a crisp disc at 16px, where a 2-unit ring fills in to grey. Display keeps the ring.
          sun: display ? circle(p(9.375, 9.375), s(2.25)) : dot(p(9.375, 9.375), s(2.25)),
          hill: polyline([p(7.5, 20.25), [...p(14.25, 12.75), r.inner], p(20.25, 15.75)], {
            gap: { at: p(20.25, 15.75), mode: 'meet', priority: 1 },
          }),
        },
});
