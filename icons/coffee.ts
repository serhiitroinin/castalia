import { defineIcon, part, path, transformPath } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/**
 * The cup (UI units, centrelines): a flat rim at y 11, straight walls that round into a bowl, and a soft D
 * handle off the right wall, 4.5 out so its gap holds at 16px.
 */
const CUP = 'M3.5 11H16.25V15C16.25 18.75 13.75 21 10.5 21H9.25C6 21 3.5 18.75 3.5 15Z';
const HANDLE = 'M16.25 12.5H17.5C19.25 12.5 20.75 13.75 20.75 15.25C20.75 16.75 19.5 18 17.75 18H15.6';
/** Steam: two soft S curves over the cup, ending 4.5 above the rim. */
const steam = (x: number): string => `M${x} 6.5C${x - 2} 5.25 ${x + 2} 4 ${x} 2.75`;

/**
 * Coffee: a hot cup, a round-bottomed cup with a handle and two wisps of steam above it. Solid: the cup fills,
 * handle and steam stay lines. Motion: the steam draws on (hover).
 */
export default defineIcon({
  id: 'coffee',
  tier: 'rich',
  tags: ['cup', 'mug', 'tea', 'cafe', 'hot drink', 'espresso', 'break'],
  category: 'food',
  solid: true,
  parts: ({ s }) => {
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    return {
      cup: part([path(T(CUP), { fill: true })]),
      handle: part([path(T(HANDLE))]),
      steam: part([path(T(steam(7.75))), path(T(steam(12.25)))]),
    };
  },
  motion: { recipes: [drawOn(['steam'], 'hover', 'steam')] },
});
