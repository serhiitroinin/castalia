import { defineIcon, path, polyline, type Ctx, type Element } from '@castalia/dsl';
import { bubble, bubbleMedia, bubbleSlot } from './message.ts';

/**
 * forward's swoop cut to message's slot (centre (12, 10.25)): a soft curve rising from the lower left into a
 * run, ending in an open 45° head. Per size (UI units, from the slot centre): run row, tip, start, wing.
 */
export function bubbleForward(ctx: Ctx): Element[] {
  const { p } = ctx;
  const k = ctx.stroke / ctx.s(1);
  const [cx, cy] = bubbleSlot(ctx).c;
  const { row, tip, x0, y0, w } =
    k > 2
      ? { row: -1, tip: 4.25, x0: -4.25, y0: 2.75, w: 2.5 }
      : k > 1.6
        ? { row: -1, tip: 4.75, x0: -4.75, y0: 3.25, w: 3 }
        : { row: -1, tip: 5.25, x0: -5.25, y0: 3.75, w: 3.25 };
  const P = (x: number, y: number): string => p(cx + x, cy + y).map((n) => +n.toFixed(4)).join(' ');
  const yr = row;
  const run = x0 + 0.45 * (tip - x0);
  return [
    path(`M${P(x0, y0)} C${P(x0, yr + 0.35 * (y0 - yr))} ${P(x0 + 0.35 * (run - x0), yr)} ${P(run, yr)} L${P(tip - 0.25, yr)}`),
    polyline([p(cx + tip - w, cy + yr - w), p(cx + tip, cy + yr), p(cx + tip - w, cy + yr + w)]),
  ];
}

/** Message-forward: message's bubble holding forward's swoop arrow. Forward a message. No solid. */
export default defineIcon({
  id: 'message-forward',
  tier: 'standard',
  tags: ['chat', 'forward', 'share', 'pass on', 'send on', 'redirect'],
  category: 'communication',
  parts: (ctx) => bubbleMedia(bubble(ctx), bubbleForward(ctx)),
});
