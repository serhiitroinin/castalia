import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';

/**
 * The toque (UI units, centrelines): three puffs across the crown (two side puffs and a taller middle one,
 * pinched where they meet), sides dropping straight to the base, squircle corners (reach 1.5).
 */
const HAT =
  'M6.5 13.25C4.25 12.75 2.75 10.75 2.75 8.75C2.75 6.25 4.75 4.25 7.25 4.25C7.75 4.25 8.25 4.35 8.75 4.5' +
  'C9.5 3.25 10.75 2.75 12 2.75C13.25 2.75 14.5 3.25 15.25 4.5C15.75 4.35 16.25 4.25 16.75 4.25' +
  'C19.25 4.25 21.25 6.25 21.25 8.75C21.25 10.75 19.75 12.75 17.5 13.25V19.75C17.5 20.95 17.2 21.25 16 21.25' +
  'H8C6.8 21.25 6.5 20.95 6.5 19.75Z';
const BAND = 16.75;

/** Chef hat: a puffy toque over a straight band. Solid: filled, the band line cut out. */
export default defineIcon({
  id: 'chef-hat',
  tier: 'rich',
  tags: ['toque', 'chef', 'cook', 'kitchen', 'restaurant', 'culinary'],
  category: 'food',
  solid: true,
  parts: ({ p, s, solid }) => ({
    hat: part([
      path(transformPath(HAT, { scale: s(1) }), { fill: true }),
      line(p(solid ? 5.5 : 6.5, BAND), p(solid ? 18.5 : 17.5, BAND), { knock: true }),
    ]),
  }),
});
