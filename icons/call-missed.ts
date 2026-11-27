import { defineIcon, line, part, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { lyingHandset } from './call-end.ts';
import { MARK_WING } from './phone.ts';

/**
 * The missed-call bounce, grown and centred over the lying handset (UI units): the call comes in from the top
 * right down 45° to `dip`, then is sent back up 45° to `tip` at the top left, which carries arrow-up's open
 * head (phone's `MARK_WING`). The head points back up-left, against the reading direction, so the mark never
 * reads as a call going out (an up-right head is phone-outgoing's arrow).
 */
export const BOUNCE = { from: [17.75, 3.25] as Vec, dip: [12.75, 8.25] as Vec, tip: [6.75, 2.25] as Vec } as const;

export function bounceArrow(ctx: Ctx): Element[] {
  const { p } = ctx;
  const { from, dip, tip } = BOUNCE;
  return [line(p(...from), p(...dip)), ...arrowBetween(ctx, dip, tip, MARK_WING)];
}

/**
 * Call-missed: call-end's lying handset (0.66 of phone, top at 12.25) under the bounce arrow, head up-left:
 * the call came down and was turned back. The lying handset and the head on the left keep it apart from
 * phone-missed (upright handset, small bounce heading up-right in its corner). Outline only.
 */
export default defineIcon({
  id: 'call-missed',
  tier: 'standard',
  tags: ['missed call', 'unanswered', 'call log', 'call', 'telephone', 'arrow'],
  category: 'communication',
  parts: (ctx) => ({
    handset: part([lyingHandset(ctx, 0.66, 12.25)], { origin: ctx.p(12, 16.75) }),
    arrow: part(bounceArrow(ctx), { origin: ctx.p(...BOUNCE.dip) }),
  }),
});
