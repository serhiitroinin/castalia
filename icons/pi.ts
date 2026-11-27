import { defineIcon, part, path, transformPath } from '@castalia/dsl';

/**
 * The lower-case π (UI units, centrelines), set like the other math glyphs on 4.5–19.5. The bar runs across at y 6.5
 * from a short rising lead-in at the left (4.5, 8.25) to 19.5. The left leg drops from (9.25, 6.5) and sweeps out to
 * a foot at (6.5, 19.5); the right leg drops straight from (15, 6.5) and turns up into a small tail ending (19.5, 18).
 */
const BAR = 'M4.5 8.25C5 7 6 6.5 7.5 6.5H19.5';
const LEFT = 'M9.25 6.5C9.25 12.5 8.5 16.75 6.5 19.5';
const RIGHT = 'M15 6.5V16.75C15 18.6 16 19.5 17.25 19.5C18.25 19.5 19 19 19.5 18';

/** Pi: the constant π. A glyph: no solid. */
export default defineIcon({
  id: 'pi',
  tier: 'standard',
  glyph: true,
  tags: ['constant', 'circle', 'geometry', 'math', 'greek', 'trigonometry'],
  category: 'dev',
  parts: ({ s }) => ({
    letter: part([BAR, LEFT, RIGHT].map((d) => path(transformPath(d, { scale: s(1) })))),
  }),
});
