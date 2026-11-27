import { defineIcon, line, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { MARK_WING, markedPhone } from './phone.ts';

/**
 * The missed-call bounce (UI units): in from the left down to `dip`, then back up and out to `tip`, so the
 * call comes in and turns away. The rising leg carries arrow-up's open head, cut a little shorter than the other marks'.
 */
export const MISSED = { from: [14.75, 4.25] as Vec, dip: [17.25, 6.75] as Vec, tip: [21.25, 2.75] as Vec } as const;

/** The head is half a unit shorter than the other marks' (`MARK_WING`), so its flat arm keeps a 16px stroke of air to the falling leg. */
const WING = MARK_WING - 0.5;

export function missedArrow(ctx: Ctx): Element[] {
  const { p } = ctx;
  const { from, dip, tip } = MISSED;
  return [line(p(...from), p(...dip)), ...arrowBetween(ctx, dip, tip, WING)];
}

/** Phone-missed: phone's handset with the bounce arrow (down, then back up and away) in the top-right corner. */
export default defineIcon({
  id: 'phone-missed',
  tier: 'standard',
  tags: ['call', 'telephone', 'missed call', 'unanswered', 'call log', 'arrow'],
  category: 'communication',
  parts: (ctx) => markedPhone(ctx, missedArrow(ctx)),
});
