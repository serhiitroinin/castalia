import { defineIcon, part } from '@castalia/dsl';
import { cutBase, offSlash } from './_cut.ts';
import { drawOn } from './_motion.ts';
import { routeEnds, routeWay } from './route.ts';

/**
 * Route-off: route.ts's drawing as is (start ring bottom left, pin top right, the winding way between) crossed by
 * the `off` slash (full TLBR diagonal, the line of `badge('off')`, as every -off icon). Ring and pin sit off the
 * diagonal and stay whole; the way's S runs along the diagonal, so cutting it back around the slash with the badge
 * gap (bell-off), crumbs dropped, leaves only the ring's upright: start and goal with the way between them gone.
 * No solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'route-off',
  tier: 'standard',
  tags: ['no route', 'directions off', 'path', 'navigation', 'disabled', 'slash'],
  category: 'maps',
  parts: (ctx) => {
    const way = cutBase(ctx, [routeWay(ctx)]);
    return {
      ends: part(cutBase(ctx, routeEnds(ctx))),
      ...(way.length ? { way: part(way) } : {}),
      off: part([offSlash(ctx)]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
