import { defineIcon, polyline, type Ctx, type Element } from '@castalia/dsl';
import { chevronArm, chevronPoints } from './chevron-right.ts';
import { bubbleMedia, type BubbleSlot } from './message.ts';
import { roundBubble, roundBubbleSlot } from './message-circle.ts';

/**
 * folder-code's `< >`: two of chevron-right's chevrons pointing out, at scale `f`, their boxes `spread` × f
 * either side of the slot centre, kept at least `air` of ink apart at their open ends.
 */
function brackets(ctx: Ctx, slot: BubbleSlot, f: number, air: number): Element[] {
  const { p, stroke, s } = ctx;
  const k = stroke / s(1);
  const [cx, cy] = slot.c;
  const d = Math.max(4.25 * f, (chevronArm * f + k + air) / 2);
  return (['left', 'right'] as const).map((dir) =>
    polyline(chevronPoints(dir, f, [cx + (dir === 'left' ? -d : d), cy], 0).map(([x, y]) => p(x, y))),
  );
}

/**
 * The largest `< >` (scale up to 0.8, folder-code's) whose tips stay inside the round slot. At 16 the slot
 * is 4 across, so the tips may run half a unit past it and the open ends keep only 1.5 of air.
 */
export function roundCode(ctx: Ctx, slot: BubbleSlot): Element[] {
  const k = ctx.stroke / ctx.s(1);
  const air = k > 2 ? 1.5 : k;
  const lim = slot.r + (k > 2 ? 0.5 : 0);
  let f = 0.8;
  for (; f > 0.3; f -= 0.025) {
    const a = chevronArm * f;
    const d = Math.max(4.25 * f, (a + k + air) / 2);
    if (d + a / 2 <= lim && Math.hypot(d - a / 2, a) <= lim) break;
  }
  return brackets(ctx, slot, f, air);
}

/** Message-circle-code: message-circle's round bubble holding folder-code's `< >` brackets. No solid. */
export default defineIcon({
  id: 'message-circle-code',
  tier: 'standard',
  tags: ['chat', 'comment', 'code', 'developer', 'programming', 'code review'],
  category: 'communication',
  parts: (ctx) => bubbleMedia(roundBubble(ctx), roundCode(ctx, roundBubbleSlot(ctx))),
});
