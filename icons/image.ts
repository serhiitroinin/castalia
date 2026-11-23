import { circle, container, defineIcon, polyline, roundedRect } from '@castalia/dsl';

/** Picture: square frame, sun, one hill that meets the right edge. */
export default defineIcon({
  id: 'image',
  tier: 'standard',
  tags: ['picture', 'photo', 'media', 'gallery'],
  category: 'media',
  parts: ({ p, s, r }) => ({
    frame: container(roundedRect(s(3.75), s(3.75), s(16.5), s(16.5), r.outer)),
    sun: circle(p(8.75, 8.75), s(2)),
    hill: polyline([p(7.5, 20.25), [...p(14.25, 13.5), r.inner], p(20.25, 19.5)], {
      gap: { at: p(20.25, 19.5), mode: 'meet', priority: 1 },
    }),
  }),
});
