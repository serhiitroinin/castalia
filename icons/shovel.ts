import { defineIcon, part, path, transformPath, type Ctx } from '@castalia/dsl';

/**
 * The shovel upright (UI units, about 12 12): a T grip, the shaft, and a pointed spade blade whose square
 * shoulders meet the shaft.
 */
const HANDLE = 'M9.5 1.25H14.5M12 1.25V14.5';
const BLADE = 'M8.5 14.5H15.5V19C15.5 21.5 13.75 23.5 12 24.75C10.25 23.5 8.5 21.5 8.5 19Z';

/**
 * Shovel: a garden spade tilted 45 degrees, grip to the upper right and the pointed blade to the lower left. No
 * solid.
 */
export default defineIcon({
  id: 'shovel',
  tier: 'standard',
  tags: ['dig', 'spade', 'garden', 'tool', 'soil', 'gardening'],
  category: 'nature',
  parts: ({ p, s }: Ctx) => {
    const T = (d: string) => transformPath(d, { rotate: 45, scale: s(1) });
    return {
      shovel: part([path(T(HANDLE)), path(T(BLADE))], { origin: p(12, 12) }),
    };
  },
});
