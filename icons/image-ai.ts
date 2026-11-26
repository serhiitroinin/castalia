import { defineIcon, part, type Element, type Vec } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { sparkles } from './camera-ai.ts';
import { imageParts } from './image.ts';

/**
 * Cluster placement per size (UI units): the large star in the modifier corner just up-left of the
 * badge centre, the small one up and right of it, the pair inside the live area. At 16 and 20px the
 * small star is a dot just inside the frame's right edge, and the large star is a little smaller.
 */
const spark = (k: number): { c: Vec; R: number; off: number } =>
  k > 2 ? { c: [17.25, 18.75], R: 2.25, off: 3.375 } : k > 1.6 ? { c: [17.5, 19], R: 2.5, off: 3.5 } : { c: [17, 19], R: 3, off: 3.75 };

/**
 * Generated picture: the image with the AI sparkles (camera-ai's cluster) in the modifier corner. The
 * frame and ridge are cut back around the pair with the badge gap, as camera-ai cuts its body.
 */
export default defineIcon({
  id: 'image-ai',
  tier: 'standard',
  tags: ['generated image', 'picture', 'sparkles', 'generative', 'photo', 'ai photo'],
  category: 'media',
  parts: (ctx) => {
    const { c, R, off } = spark(ctx.stroke / ctx.s(1));
    const marks = sparkles(ctx, c, R, off);
    const img = imageParts(ctx);
    return {
      frame: part(clearOf(ctx, img.frame.elements as Element[], marks)),
      ridge: part(clearOf(ctx, img.ridge.elements as Element[], marks)),
      sun: img.sun,
      sparkle: part(marks),
    };
  },
});
