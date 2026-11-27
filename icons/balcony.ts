import { defineIcon, dot, line, part, path, polyline, transformPath } from '@castalia/dsl';

/** UI units, centrelines. The door's jambs are the railing's end posts. */
const DOOR = { l: 5.25, r: 18.75, top: 2.75 } as const;
/** Hand rail and floor slab run 2.5 past the end posts on both sides, so the balcony reads as a ledge jutting from a wall. */
const RAIL = { rail: 13, slab: 19.5, l: 2.75, r: 21.25 } as const;
/** Four balusters 4.5 apart (two strokes at 16); the knob shares the third one's x so it clears the jamb at 16. */
const POSTS = [5.25, 9.75, 14.25, 18.75] as const;

/**
 * Balcony: a wide door (squircle top, reach 2, knob) behind a railing whose rail and slab overhang its posts at both
 * ends. The overhangs and the knob keep it from reading as a basket or a padlock. No solid.
 */

export default defineIcon({
  id: 'balcony',
  tier: 'standard',
  tags: ['terrace', 'veranda', 'railing', 'apartment', 'patio', 'loggia'],
  category: 'home',
  parts: ({ p, s }) => {
    const { rail, slab, l, r } = RAIL;
    const posts = POSTS.map((x) => `M${x} ${rail}V${slab}`).join('');
    return {
      door: part([
        polyline([
          [...p(DOOR.l, rail), 0],
          [...p(DOOR.l, DOOR.top), s(2)],
          [...p(DOOR.r, DOOR.top), s(2)],
          [...p(DOOR.r, rail), 0],
        ]),
        dot(p(14.25, 8.5)),
      ]),
      railing: part([
        line(p(l, rail), p(r, rail)),
        line(p(l, slab), p(r, slab)),
        path(transformPath(posts, { scale: s(1) })),
      ]),
    };
  },
});
