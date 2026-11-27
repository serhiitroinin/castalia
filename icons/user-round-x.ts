import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedUser, BADGED } from './user-plus.ts';
import { roundFigure } from './user-round.ts';

/**
 * User-round-x: user-round's person (user-plus's badged place) with `_badge`'s corner x (the rulebook badge,
 * bottom right), cut back around it with the badge gap. Remove a person.
 */
export default defineIcon({
  id: 'user-round-x',
  tier: 'standard',
  tags: ['person', 'remove', 'delete', 'account', 'member', 'block'],
  category: 'people',
  parts: (ctx) => badgedUser(ctx, cornerGlyph(ctx, 'x'), badgeCentre('x'), BADGED, roundFigure),
});
