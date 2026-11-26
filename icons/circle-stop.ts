import { defineIcon, roundedRect } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';

/**
 * circle-play's ring holding a soft stop square, 7 on centre (6.5 at 16px so its corners clear the ring),
 * reach 2. No solid (research/concepts.json).
 */
export default defineIcon({
  id: 'circle-stop',
  tier: 'lean',
  tags: ['stop', 'end', 'halt', 'media', 'player', 'finish'],
  category: 'media',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const side = stroke / s(1) > 2 ? 6.5 : 7;
    return ringMedia(ctx, [roundedRect(...p(12 - side / 2, 12 - side / 2), s(side), s(side), s(2))]);
  },
});
