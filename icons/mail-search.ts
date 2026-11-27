import { defineIcon } from '@castalia/dsl';
import { magnifier } from './book-search.ts';
import { badgedMail } from './mail-open.ts';

/**
 * Mail-search: mail's envelope with book-search's magnifier (search's lens scaled down), a unit further
 * into the corner (as the mail badge) with its handle out to 21.5, as the corner badge,
 * body and flap cut back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'mail-search',
  tier: 'standard',
  tags: ['email', 'envelope', 'find', 'lookup', 'magnifier', 'inbox'],
  category: 'communication',
  parts: (ctx) => badgedMail(ctx, magnifier(ctx, [18.25, 18.25], 21.5)),
});
