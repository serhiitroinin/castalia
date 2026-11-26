import { circle, defineIcon, elementGeometry, part, type Vec } from '@castalia/dsl';
import { ridge, sun } from './image.ts';

/** The sun moves in toward the centre so it keeps a full ink gap from the ring. */
const SUN_C: Vec = [9.25, 9.25];

/**
 * Round picture: the image's ridge and sun inside the standard ring (circle-plus's, r 10 to the ink
 * edge) instead of the squircle. The ridge is the image's, clipped to the ring's centreline.
 */
export default defineIcon({
  id: 'image-circle',
  tier: 'standard',
  tags: ['round photo', 'picture', 'avatar', 'profile', 'thumbnail', 'circle'],
  category: 'media',
  parts: (ctx) => {
    const { p, s, hw, grid } = ctx;
    const ring = circle(p(12, 12), s(10) - hw);
    return {
      frame: part([ring]),
      ridge: part(ridge(ctx, elementGeometry(ring, grid)[0]!)),
      sun: part([sun(ctx, SUN_C)]),
    };
  },
});
