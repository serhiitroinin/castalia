import { defineIcon } from '@castalia/dsl';
import { easeParts } from './ease-in.ts';

/** Ease-out: ease-in's dotted frame and curve, mirrored: it climbs at once and levels off along the top. No solid. */
export default defineIcon({
  id: 'ease-out',
  tier: 'standard',
  tags: ['easing', 'animation', 'timing', 'curve', 'decelerate', 'motion'],
  category: 'design',
  parts: (ctx) => easeParts(ctx, 'out'),
});
