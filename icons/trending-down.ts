import { defineIcon, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { ZIG, zigArrow } from './trending-up.ts';

/** Trending down: trending-up's zig-zag flipped top to bottom, falling to its arrowhead. No solid. */
export default defineIcon({
  id: 'trending-down',
  tier: 'standard',
  tags: ['trend', 'decline', 'decrease', 'falling', 'loss', 'stocks'],
  category: 'data-charts',
  parts: (ctx) => ({ trend: part(zigArrow(ctx, ZIG.map(([x, y]) => [x, 24 - y] as const))) }),
  motion: { recipes: [drawOn(['trend'])] },
});
