import { defineIcon, line, part } from '@castalia/dsl';

/**
 * The number sign (UI units, centrelines): two bars across at y 8.75 and 15.25 (x 4.5–19.5, minus's 15), and two
 * uprights 5.5 apart, y 4–20, each leaning 1.5 to the right over its height like a typeset #. The bars and
 * uprights cross at a stroke of air from every end, so the four ends stay distinct at 16.
 */
export const HASH = { bars: [8.75, 15.25], x0: 4.5, x1: 19.5, posts: [9.25, 14.75], t: 4, b: 20, lean: 1.5 } as const;

/** Hash: "#", slanted uprights over level bars. A glyph: no solid. */
export default defineIcon({
  id: 'hash',
  tier: 'lean',
  glyph: true,
  tags: ['hashtag', 'number', 'pound', 'octothorpe', 'channel', 'tag'],
  category: 'dev',
  parts: ({ p }) => {
    const { bars, x0, x1, posts, t, b, lean } = HASH;
    return {
      bars: part(bars.map((y) => line(p(x0, y), p(x1, y)))),
      posts: part(posts.map((x) => line(p(x + lean / 2, t), p(x - lean / 2, b)))),
    };
  },
});
