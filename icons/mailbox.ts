import { defineIcon, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/** Stroke in 24-unit space (2.25 at 16, 1.8 at 20, 1.5 at 24). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The roadside mailbox from the side (UI units, centrelines): a long box (x 2.5–18.5, y 10–17.5), its roof
 * rounded at both ends (container reach 5, clamped to the box's height) and its floor corners tight (2); the
 * post down from under its middle to the live area's foot; the flag raised on a pole at the back end, its
 * plate flying back over the roof, a stroke of ink or more clear of it.
 */
export const MAILBOX = { l: 2.5, r: 18.5, t: 10, b: 17.5, post: 10.5, foot: 21.5, pole: 15.5, flagTop: 2.5, flagR: 20.5 } as const;

/** The box: rounded roof, tight floor corners. */
function box({ p, s, r }: Ctx): Element {
  const { l, r: right, t, b } = MAILBOX;
  return roundedRect(...p(l, t), s(right - l), s(b - t), [r.outer, r.outer, s(2), s(2)]);
}

/** The door: a line a little in from the front (left) end, roof to floor, from 20px. */
function door(ctx: Ctx): Element {
  const { p } = ctx;
  const { l, t, b } = MAILBOX;
  return line(p(l + 4.25, t), p(l + 4.25, b), { min: 20 });
}

/**
 * The flag: pole from the box's middle up past the roof, the plate flying back from its top: a small
 * squircle (3.25 deep at 24, 3.75 at 20, so its counter keeps a stroke of ink), at 16 a single bar.
 */
function flag(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const { pole, flagTop, flagR, t, b } = MAILBOX;
  const staff = line(p(pole, (t + b) / 2), p(pole, flagTop));
  if (k > 2) return [staff, line(p(pole, flagTop), p(flagR, flagTop))];
  const depth = k > 1.6 ? 3.75 : 3.25;
  return [staff, roundedRect(...p(pole, flagTop), s(flagR - pole), s(depth), [0, s(1.2), s(1.2), 0])];
}

/**
 * Mailbox: a roadside mailbox from the side, rounded roof on a post, the flag up. Its door shows from 20px.
 * No solid. Hover: the flag waves.
 */
export default defineIcon({
  id: 'mailbox',
  tier: 'standard',
  tags: ['postbox', 'letterbox', 'post', 'delivery', 'letters', 'inbox'],
  category: 'communication',
  parts: (ctx) => {
    const { p } = ctx;
    const { post, b, foot, pole } = MAILBOX;
    return {
      box: part([box(ctx), door(ctx)]),
      post: part([line(p(post, b), p(post, foot))]),
      flag: part(flag(ctx), { origin: p(pole, (MAILBOX.t + b) / 2) }),
    };
  },
  motion: { recipes: [wiggle('flag', 'hover', 'wave')] },
});
