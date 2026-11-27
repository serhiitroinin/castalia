import { defineIcon, elementGeometry, geometry as G, part, type Vec } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { insideOf, trim } from './image.ts';
import { figure, type Place } from './user-plus.ts';

/** The front person: user.ts at 0.85, low left. */
const FRONT: Place = { c: [9.25, 12.75], f: 0.85 };
/** The person behind: user.ts at 0.75, high right, its head and right shoulder clear of the front one. */
const BACK: Place = { c: [15.75, 10.75], f: 0.75 };

/**
 * Users: two of user.ts's people, one in front of the other. The front one is whole; the back one shows only
 * where it clears the front one's silhouette by a stroke of ink (its head and right shoulder), as bookmarks
 * trims its back ribbon. Solid: the front person fills; the back one stays a line, as bookmarks. Motion: both
 * pop on hover, the back one a beat later.
 */
export default defineIcon({
  id: 'users',
  tier: 'standard',
  tags: ['people', 'group', 'team', 'members', 'community', 'accounts'],
  category: 'people',
  solid: true,
  parts: (ctx) => {
    const { stroke, grid } = ctx;
    const front = figure(ctx, FRONT, { fill: true, closed: ctx.solid });
    // The silhouette: the head and the shoulders closed under the feet.
    const shapes = figure(ctx, FRONT, { closed: true }).map((el) => elementGeometry(el, grid)[0]!);
    const ins = shapes.map((sp) => insideOf(sp));
    const clear = stroke + Math.max(grid.badge.gap, stroke);
    const hidden = (q: Vec): boolean =>
      ins.some((f) => f(q)) || shapes.some((sp) => G.nearestOnSubpath(sp, q).distance < clear);
    const o = (pl: Place) => ({ origin: ctx.p(pl.c[0], pl.c[1]) });
    return {
      back: part(figure(ctx, BACK).flatMap((el) => trim(ctx, el, hidden)), o(BACK)),
      front: part(front, o(FRONT)),
    };
  },
  motion: { recipes: [pop(['front', 'back'], 'hover', 'group', 60)] },
});
