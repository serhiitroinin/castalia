import { defineIcon, line } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';

/** Bar centrelines ±2.25 from centre (ink gap of a stroke at 16px), 7.5 tall: as tall as the ring's play triangle reads. */
const BAR = { dx: 2.25, half: 3.75 } as const;

/** circle-play's ring holding two pause bars. Solid: filled disc, bars cut out. */
export default defineIcon({
  id: 'circle-pause',
  tier: 'lean',
  tags: ['pause', 'hold', 'break', 'media', 'player', 'audio'],
  category: 'media',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    return ringMedia(ctx, [
      line(p(12 - BAR.dx, 12 - BAR.half), p(12 - BAR.dx, 12 + BAR.half)),
      line(p(12 + BAR.dx, 12 - BAR.half), p(12 + BAR.dx, 12 + BAR.half)),
    ]);
  },
});
