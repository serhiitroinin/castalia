import { defineIcon, part, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { BADGE_C, badgeGap, badgeCentre, cornerGlyph } from './_badge.ts';
import { trim } from './image.ts';
import { cutBack } from './mail-open.ts';
import { BUBBLE, bubble, SOFT_TAIL } from './message.ts';

/**
 * The bubble with a corner modifier (`glyph`, drawn bottom right), as mail-open's `badgedMail` in outline:
 * the bubble is cut back wherever it comes within the badge gap (`badgeGap`) of the
 * glyph's ink, and stubs shorter than 4 dropped. A badge-sized glyph always reaches the short bottom run
 * between the tail and the corner, so that run goes entirely: the tail's front side ends in its soft join
 * instead of trailing a stub towards the badge. Outline only. The anchor for every badged message-* icon.
 */
export function badgedBubble(ctx: Ctx, glyph: readonly Element[], origin: Vec = BADGE_C, reach = 5) {
  const { s } = ctx;
  const gap = badgeGap(ctx);
  const runFrom = s(SOFT_TAIL.front + SOFT_TAIL.join);
  const run = (q: Vec): boolean => Math.abs(q[1] - s(BUBBLE.b)) < s(0.05) && q[0] > runFrom + s(0.05);
  const cut = cutBack(ctx, [bubble(ctx, reach, {})], glyph, gap).flatMap((el) => trim(ctx, el, run));
  return {
    bubble: part(cut, { origin: ctx.p(12, 12) }),
    badge: part([...glyph], { origin: ctx.p(...origin) }),
  };
}

/**
 * Message-search: message's bubble with `_badge`'s corner magnifier (the rulebook badge, as mail-search), the
 * bubble cut back around it. No solid.
 */
export default defineIcon({
  id: 'message-search',
  tier: 'standard',
  tags: ['chat', 'comment', 'find', 'lookup', 'magnifier', 'conversation'],
  category: 'communication',
  parts: (ctx) => badgedBubble(ctx, cornerGlyph(ctx, 'search'), badgeCentre('search')),
});
