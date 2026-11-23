import { circle, container, defineIcon, part, polygon, polyline, roundedRect } from '@castalia/dsl';

/** Picture: square frame, sun, one hill that meets the right edge. */
export default defineIcon({
  id: 'image',
  tier: 'standard',
  tags: ['picture', 'photo', 'media', 'gallery'],
  category: 'media',
  solid: true,
  parts: ({ p, s, r, solid }) =>
    solid
      ? {
          // Solid: filled frame; sun and hill cut out, the hill kept clear of the frame edge.
          frame: part([
            container(roundedRect(s(3.75), s(3.75), s(16.5), s(16.5), r.outer, { fill: true })),
            circle(p(8.75, 8.75), s(2), { hole: true }),
            polygon(
              [
                [...p(6, 18.25), r.detail],
                [...p(14.25, 11), r.inner],
                [...p(18.25, 14.5), r.detail],
                [...p(18.25, 18.25), r.detail],
              ],
              { hole: true },
            ),
          ]),
        }
      : {
          frame: container(roundedRect(s(3.75), s(3.75), s(16.5), s(16.5), r.outer)),
          sun: circle(p(8.75, 8.75), s(2)),
          hill: polyline([p(7.5, 20.25), [...p(14.25, 13.5), r.inner], p(20.25, 19.5)], {
            gap: { at: p(20.25, 19.5), mode: 'meet', priority: 1 },
          }),
        },
});
