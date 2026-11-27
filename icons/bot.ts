import { defineIcon, dot, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The robot head (UI units, centrelines): a squircle box x `l`–`r`, y `t`–`b` (reach 4.5), ear stubs on both
 * walls at `earY` reaching out to `earX` from the wall, and an antenna standing on the top's middle with a round
 * knob at `knobY`.
 */
export const BOT = { l: 4.5, r: 19.5, t: 8, b: 20.5, reach: 4.5, earY: 14.25, earX: 2.25, knobY: 3.5 } as const;

/** The knob: a dot clearly wider than the stem (1.4 at 24, 1.95 at 16). */
const knobR = (k: number): number => 0.75 * k + 0.25;

/** Antenna standing on `topY`: a stem up to the knob centre and the knob (a filled dot at every size). */
export function botAntenna(ctx: Ctx, topY: number, knobY: number = BOT.knobY): Element[] {
  const { p, s } = ctx;
  const r = knobR(strokeK(ctx));
  // The knob's disc stays inside the live area (its centre at least r below y 2).
  const y = Math.max(knobY, 2 + r);
  return [line(p(12, topY), p(12, y)), dot(p(12, y), s(r))];
}

/**
 * The face centred on `cy`: two short upright eyes (smile's eye length, a little wider apart) and, from 24px, a
 * flat mouth `mouth` below the eyes. Knocked out of a filled head in solid.
 */
export function botFace(ctx: Ctx, cy: number, mouth = 4.25): Element[] {
  const { p, solid } = ctx;
  const knock = solid ? { knock: true as const } : {};
  const [t, b] = [cy - 0.875, cy + 0.875];
  return [
    line(p(9, t), p(9, b), knock),
    line(p(15, t), p(15, b), knock),
    line(p(10.25, b + mouth - 1), p(13.75, b + mouth - 1), { ...knock, min: 24 }),
  ];
}

/** The ears: short stubs leaving each wall at `BOT.earY`. */
export function botEars({ p }: Ctx): Element[] {
  const { l, r, earY, earX } = BOT;
  return [line(p(earX, earY), p(l, earY)), line(p(24 - earX, earY), p(r, earY))];
}

/** The whole bot: head (filled in solid), ears, antenna and face. Shared with bot-off. */
export function botParts(ctx: Ctx) {
  const { p, s } = ctx;
  const { l, r, t, b, reach } = BOT;
  const cy = strokeK(ctx) > 2 ? (t + b) / 2 - 0.5 : 13;
  return {
    head: part([roundedRect(...p(l, t), s(r - l), s(b - t), s(reach), { fill: true }), ...botEars(ctx)], {
      origin: p(12, b),
    }),
    antenna: part(botAntenna(ctx, t), { origin: p(12, t) }),
    face: part(botFace(ctx, cy), { origin: p(12, cy) }),
  };
}

/**
 * Bot: a friendly robot head, a squircle box with ear stubs, an antenna with a round knob, two upright eyes and,
 * from 24, a flat mouth. Solid: the head fills, eyes and mouth cut out; ears and antenna stay lines. Motion: the
 * antenna wiggles on hover.
 */
export default defineIcon({
  id: 'bot',
  tier: 'rich',
  tags: ['robot', 'chatbot', 'assistant', 'ai', 'automation', 'agent'],
  category: 'ai',
  solid: true,
  parts: (ctx) => botParts(ctx),
  motion: { recipes: [wiggle('antenna')] },
});
