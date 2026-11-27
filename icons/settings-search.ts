import { defineIcon } from '@castalia/dsl';
import { magnifier } from './book-search.ts';
import { badgedGear, is16 } from './settings-alert.ts';

/**
 * Settings-search: gear.ts's wheel with book-search's magnifier badge bottom right (ring r 2.75 at 17.25, 2.5 at
 * 16), the wheel cut back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'settings-search',
  tier: 'standard',
  tags: ['gear', 'cog', 'find setting', 'search settings', 'preferences', 'magnifier'],
  category: 'system',
  parts: (ctx) => {
    const c: [number, number] = is16(ctx) ? [18.5, 18.5] : [18.25, 18.25];
    return badgedGear(ctx, magnifier(ctx, c, 21.5), c);
  },
});
