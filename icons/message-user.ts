import { defineIcon } from '@castalia/dsl';
import { person } from './book-user.ts';
import { badgedBubble } from './message-search.ts';

/**
 * Message-user: message's bubble with book-user's badge person (user's head and open shoulders) as the corner
 * badge, the bubble cut back around it. No solid.
 */
export default defineIcon({
  id: 'message-user',
  tier: 'standard',
  tags: ['chat', 'person', 'contact', 'profile', 'direct message', 'account'],
  category: 'communication',
  parts: (ctx) => badgedBubble(ctx, person(ctx, 18), [18, 18]),
});
