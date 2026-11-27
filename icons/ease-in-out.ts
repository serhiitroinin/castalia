import { defineIcon } from '@castalia/dsl';
import { easeParts } from './ease-in.ts';

/** Ease-in-out: ease-in's dotted frame and curve, an S that starts and ends slow. No solid. */
export default defineIcon({
  id: 'ease-in-out',
  tier: 'standard',
  tags: ['easing', 'animation', 'timing', 's-curve', 'smooth', 'motion'],
  category: 'design',
  parts: (ctx) => easeParts(ctx, 'in-out'),
});
