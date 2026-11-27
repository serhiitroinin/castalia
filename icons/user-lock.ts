import { defineIcon, type Ctx } from '@castalia/dsl';
import { padlock } from './book-lock.ts';
import { BADGED, badgedUser, is16, type Place } from './user-plus.ts';

/** At 16 the heavier shackle reaches the head: the person sits 0.5 left and 1.25 up there, so the head keeps whole. */
const place = (ctx: Ctx): Place => (is16(ctx) ? { c: [BADGED.c[0] - 0.5, BADGED.c[1] - 1.25], f: BADGED.f } : BADGED);

/**
 * User-lock: user-plus's person with book-lock's padlock as the corner badge (the person a little
 * further up-left at 16), the right shoulder cut back around it with the badge gap. A private or locked account.
 * Solid: head and shoulders filled, the shoulders notched along the same line, the padlock drawn in the notch.
 */
export default defineIcon({
  id: 'user-lock',
  tier: 'standard',
  tags: ['person', 'private', 'locked', 'secure', 'account', 'padlock'],
  category: 'people',
  solid: true,
  parts: (ctx) => badgedUser(ctx, padlock(ctx), undefined, place(ctx)),
});
