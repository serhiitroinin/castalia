import { defineIcon } from '@castalia/dsl';
import { padlock } from './book-lock.ts';
import { badgedMail, shifted } from './mail-open.ts';

/**
 * Mail-lock: mail's envelope with book-lock's padlock as the corner badge, moved 0.5 further into the
 * corner (less than the mail badge, to keep the optical centre at 16), body and flap cut
 * back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'mail-lock',
  tier: 'standard',
  tags: ['email', 'envelope', 'encrypted', 'private', 'secure', 'confidential'],
  category: 'communication',
  parts: (ctx) => badgedMail(ctx, padlock(shifted(ctx, 0.5, 0.5))),
});
