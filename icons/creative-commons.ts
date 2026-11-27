import { arc, defineIcon } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';

/**
 * Creative-commons: circle-play's ring holding closed-caption's "cc", two arcs open to the right. 20 and up
 * r 2.5 at x 9.25 / 14.75, open ±55°; 16 r 2 at 9.5 / 14.5, open ±65° so the first C's ends clear the
 * second and both keep a stroke clear of the ring. No solid.
 */
export default defineIcon({
  id: 'creative-commons',
  tier: 'standard',
  tags: ['license', 'cc', 'attribution', 'open content', 'copyright', 'legal'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const c = stroke / s(1) > 2 ? { r: 2, x: [9.5, 14.5], open: 65 } : { r: 2.5, x: [9.25, 14.75], open: 55 };
    const letter = (x: number) => arc(p(x, 12), s(c.r), c.open, 360 - c.open);
    const { ring, mark } = ringMedia(ctx, [letter(c.x[0]!), letter(c.x[1]!)]);
    return { ring, letters: mark };
  },
});
