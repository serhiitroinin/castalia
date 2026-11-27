import { defineIcon, part, path, transformPath } from '@castalia/dsl';

/**
 * A slice of bread (UI units, centrelines): the crown swells out past the sides into two round shoulders and a
 * flat-ish top, then the sides drop straight to a base with squircle corners (reach 3.5).
 */
const SLICE =
  'M5.5 11C3.75 10.5 2.75 9.25 2.75 7.75C2.75 5 6 3.25 12 3.25C18 3.25 21.25 5 21.25 7.75C21.25 9.25 20.25 10.5 18.5 11' +
  'V17.5C18.5 20.3 18.2 21 15 21H9C5.8 21 5.5 20.3 5.5 17.5Z';

/** Bread: a slice of toast, front view, its crown wider than its base. Solid: filled. */
export default defineIcon({
  id: 'bread',
  tier: 'standard',
  tags: ['toast', 'loaf', 'slice', 'bakery', 'breakfast', 'sandwich'],
  category: 'food',
  solid: true,
  parts: ({ s }) => ({ slice: part([path(transformPath(SLICE, { scale: s(1) }), { fill: true })]) }),
});
