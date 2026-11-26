import { defineIcon, part, polyline, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * The inbox (UI units, centrelines): an 18.5 × 16.5 tray (x 2.75–21.25, y 3.75–20.25, container reach
 * 4.5). Its front edge runs across at `edge` and steps down into a notch in the middle (`notchL`..`notchR`
 * at the rim, `notch` deep, sides slanting in by `slant`, soft turns of reach 1.2). 16: the notch is
 * 0.75 shallower so its floor keeps a stroke of ink above the tray's bottom.
 */
export const INBOX = { l: 2.75, r: 21.25, t: 3.75, b: 20.25, edge: 12.75, notchL: 7.75, notchR: 16.25, slant: 1.5, notch: 3.25 } as const;

/** Stroke in 24-unit space (2.25 at 16, 1.8 at 20, 1.5 at 24). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/** The tray's outline, filled in the solid. */
export function inboxTray({ p, s }: Ctx, options: { fill?: boolean } = {}): Element {
  const { l, r, t, b } = INBOX;
  return roundedRect(...p(l, t), s(r - l), s(b - t), s(4.5), options);
}

/** The front edge with its middle notch, wall to wall. Knocked out of the filled tray in the solid. */
export function inboxEdge(ctx: Ctx): Element {
  const { p, s, solid } = ctx;
  const { l, r, edge, notchL, notchR, slant } = INBOX;
  const y = edge + INBOX.notch - (strokeK(ctx) > 2 ? 0.75 : 0);
  return polyline(
    [
      p(l, edge),
      [...p(notchL, edge), s(1.2)],
      [...p(notchL + slant, y), s(1.2)],
      [...p(notchR - slant, y), s(1.2)],
      [...p(notchR, edge), s(1.2)],
      p(r, edge),
    ],
    solid ? { knock: true } : {},
  );
}

/**
 * Inbox: a tray whose front edge dips into a notch in the middle, the slot where mail lands. Solid: the
 * tray fills and the edge is cut out of it. Hover: the edge dips once, as if something dropped in.
 */
export default defineIcon({
  id: 'inbox',
  tier: 'standard',
  tags: ['mail', 'messages', 'tray', 'incoming', 'received', 'email'],
  category: 'communication',
  solid: true,
  parts: (ctx) => ({
    tray: part([inboxTray(ctx, { fill: true })]),
    edge: part([inboxEdge(ctx)]),
  }),
  motion: { recipes: [nudge('edge', [0, 1])] },
});
