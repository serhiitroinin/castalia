import { defineIcon } from '@castalia/dsl';
import { mailBadgeGlyph, MAIL_BADGE_C } from './mail-open.ts';
import { badgedUser, BADGED } from './user-plus.ts';
import { roundFigure } from './user-round.ts';

/**
 * User-round-x: user-round's person at user-plus's badged place with the mail badge's x at the corner, the
 * shoulder cut back around it with the badge gap. Remove a person.
 */
export default defineIcon({
  id: 'user-round-x',
  tier: 'standard',
  tags: ['person', 'remove', 'delete', 'account', 'member', 'block'],
  category: 'people',
  parts: (ctx) => badgedUser(ctx, mailBadgeGlyph(ctx, 'x'), MAIL_BADGE_C, BADGED, roundFigure),
});
