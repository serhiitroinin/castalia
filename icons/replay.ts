import { defineIcon, part } from '@castalia/dsl';
import { ringPlay } from './circle-play.ts';
import { rotateArc } from './rotate-cw.ts';

/**
 * Replay: rotate-ccw's open arc (circle-play's ring, head top left) round circle-play's small play
 * triangle, so it reads as "play again". No solid.
 */
export default defineIcon({
  id: 'replay',
  tier: 'standard',
  tags: ['again', 'restart', 'repeat', 'media', 'playback', 'video'],
  category: 'media',
  parts: (ctx) => ({
    arrow: part(rotateArc(ctx, -1), { origin: ctx.p(12, 12) }),
    play: part([ringPlay(ctx)]),
  }),
});
