import { defineIcon } from '@castalia/dsl';
import { padlock } from './book-lock.ts';
import { badgedWifi } from './wifi.ts';

/**
 * Wifi-lock: wifi's mark with book-lock's padlock as the corner badge, bottom right (as file-lock). The mark
 * is placed clear of the padlock by the badge gap (a stroke at 16), shrunk only as far as that needs.
 * Solid: the knocked wedge, the padlock drawn beside it.
 */
export default defineIcon({
  id: 'wifi-lock',
  tier: 'standard',
  tags: ['wireless', 'secure', 'password', 'protected', 'private network', 'padlock'],
  category: 'devices',
  solid: true,
  parts: (ctx) => badgedWifi(ctx, padlock(ctx), [18, 18], { trimOuter: true }),
});
