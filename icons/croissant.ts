import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';

/**
 * The croissant (UI units, centrelines): a crescent of three rolls, a fat middle roll and two horns curling down
 * to points at the sides. The top edge dips at each seam, so the rolls show in the outline; the underside is
 * one concave sweep.
 */
const BODY =
  'M3.5 19C2.5 14 4 10 7 8.5C8.5 6.25 10 5.5 12 5.5C14 5.5 15.5 6.25 17 8.5C20 10 21.5 14 20.5 19' +
  'C19 16.5 17.5 15 15.5 14.25C14.5 13.75 13.25 13.5 12 13.5C10.75 13.5 9.5 13.75 8.5 14.25C6.5 15 5 16.5 3.5 19Z';
/** The seams: from each dip in the top edge down to the underside. */
const SEAMS = [[[7, 8.5], [8.5, 14.25]], [[17, 8.5], [15.5, 14.25]]] as const;

/** Croissant: a crescent pastry, front view, its middle roll and two horns split by seams. No solid. */
export default defineIcon({
  id: 'croissant',
  tier: 'rich',
  tags: ['pastry', 'bakery', 'breakfast', 'french', 'food', 'cafe'],
  category: 'food',
  parts: ({ p, s }) => ({
    croissant: part([path(transformPath(BODY, { scale: s(1) })), ...SEAMS.map(([a, b]) => line(p(a[0], a[1]), p(b[0], b[1])))]),
  }),
});
