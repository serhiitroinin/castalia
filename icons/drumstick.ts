import { defineIcon, part, path, transformPath } from '@castalia/dsl';

/**
 * The drumstick (UI units), drawn level about (12, 12) with the meat to the right, then turned −45° so the meat
 * sits upper right and the bone points to the lower left: a full round of meat tapering to a point where the
 * bone leaves it, the bone a single stroke, and the knuckle at its end two small lobes.
 */
const MEAT =
  'M8 12C10 9.5 12 6 16.25 6C19.75 6 22.25 8.75 22.25 12C22.25 15.25 19.75 18 16.25 18C12 18 10 14.5 8 12Z';
const BONE = 'M3.75 12H8';
const KNUCKLE = 'M3.75 12C4 10.25 3.5 8.75 2.25 8.75C0.75 8.75 0.25 10.75 1.5 12C0.25 13.25 0.75 15.25 2.25 15.25C3.5 15.25 4 13.75 3.75 12Z';

/** Drumstick: a chicken leg at 45°, meat upper right, the bone and its two-lobed knuckle lower left. No solid. */
export default defineIcon({
  id: 'drumstick',
  tier: 'standard',
  tags: ['chicken', 'meat', 'poultry', 'leg', 'food', 'dinner'],
  category: 'food',
  parts: ({ p, s }) => {
    const T = (d: string): string => transformPath(d, { rotate: -45, scale: s(1) });
    return {
      drumstick: part([path(T(MEAT)), path(T(BONE)), path(T(KNUCKLE))], { origin: p(12, 12) }),
    };
  },
});
