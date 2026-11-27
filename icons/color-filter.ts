import { circle, defineIcon, part } from '@castalia/dsl';

/**
 * Three equal rings (UI units, centrelines) on a triangle, one up and two below, each overlapping both others: the
 * red, green and blue channels mixing, the RGB Venn diagram. The rings cross plainly, no weaving, so all seven
 * regions of the Venn show. Radius 5.5 on a triangle of side 7: centres 1.27 radii apart, so the middle region stays
 * open, and the group's box (18 wide, 17.1 tall) sits on the centre. Unlike circles (three apart) and
 * blend (two, the lens inked), it is the three-way overlap.
 */
const R = 5.5;
const SIDE = 7;
const TOP = 12 - (SIDE * Math.sqrt(3)) / 4;

/** Color-filter: three overlapping rings, the RGB channel filter. No solid. */
export default defineIcon({
  id: 'color-filter',
  tier: 'standard',
  tags: ['rgb', 'channels', 'colour', 'overlay', 'hue', 'effects'],
  category: 'design',
  parts: (ctx) => {
    const { p, s } = ctx;
    const low = TOP + (SIDE * Math.sqrt(3)) / 2;
    const rings = [circle(p(12, TOP), s(R)), circle(p(12 - SIDE / 2, low), s(R)), circle(p(12 + SIDE / 2, low), s(R))];
    return { rings: part(rings) };
  },
});
