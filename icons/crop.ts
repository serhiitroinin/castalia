import { defineIcon, part, polygon, polyline } from '@castalia/dsl';

/**
 * Two interlocking right angles around an 11×11 frame, each arm running 4 units past the other
 * (reach 2 at the elbows). Point-symmetric about the centre. Solid: the framed area is filled.
 */
export default defineIcon({
  id: 'crop',
  tier: 'standard',
  tags: ['trim', 'frame', 'cut', 'image', 'resize', 'aspect'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, solid }) => ({
    frame: part([
      polyline([p(6.5, 2.5), [...p(6.5, 17.5), s(2)], p(21.5, 17.5)]),
      polyline([p(2.5, 6.5), [...p(17.5, 6.5), s(2)], p(17.5, 21.5)]),
      ...(solid ? [polygon([p(6.5, 6.5), [...p(17.5, 6.5), s(2)], p(17.5, 17.5), [...p(6.5, 17.5), s(2)]], { fill: true })] : []),
    ]),
  }),
});
