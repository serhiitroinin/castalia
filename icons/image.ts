import { circle, container, defineIcon, dot, part, polygon, polyline, roundedRect } from '@castalia/dsl';

/**
 * Picture: square frame, a sun and one hill, so the landscape (not the frame's cut corner) carries the
 * reading at 16px. The sun is a small disc (r 2.5, a round 3-pixel spot at 16px) centred on the
 * 9.75 pixel row and column, up and left, so it does not crowd the frame and stays well clear of the
 * signature cut; the hill lands on the bottom edge clear of the left corner and on the right wall well
 * below the cut and above the corner arc, so no wedge forms; the sun keeps more than 1.5 to the frame
 * and the hill.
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
            circle(p(9.75, 9.75), s(2.5), { hole: true }),
            polygon(
              [
                [...p(8.5, 18.25), r.detail],
                [...p(15.75, 11.5), r.inner],
                [...p(18.25, 13.75), r.detail],
                [...p(18.25, 18.25), r.detail],
              ],
              { hole: true },
            ),
          ]),
        }
      : {
          frame: container(roundedRect(s(3.75), s(3.75), s(16.5), s(16.5), r.outer)),
          // UI: a filled sun stays a crisp disc at 16px, where a 2-unit ring fills in to grey. Display keeps the ring.
          sun: display ? circle(p(9.75, 9.75), s(2)) : dot(p(9.75, 9.75), s(2.5)),
          hill: polyline([p(9, 20.25), [...p(15.75, 12.75), r.inner], p(20.25, 16.5)], {
            gap: { at: p(20.25, 16.5), mode: 'meet', priority: 1 },
          }),
        },
});
