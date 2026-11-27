import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { botAntenna, botFace } from './bot.ts';
import { bubble } from './message.ts';
import { SQUARE_REACH } from './message-square.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * message-square's bubble pressed down from the top, about the tail tip (y 21.5), so its top sits at `TOP` and
 * bot's antenna fits above it. Only the height changes (× 0.827); the width and corners stay message-square's.
 */
const TOP = 6;
const TIP_Y = 21.5;
const K = (TIP_Y - TOP) / (TIP_Y - 2.75);
const squashed = (ctx: Ctx): Ctx => ({ ...ctx, p: (x: number, y: number) => ctx.p(x, TIP_Y - (TIP_Y - y) * K) }) as Ctx;

/** The body's bottom edge after the squash (message's 17.75), and the face centre between it and the top. */
const BODY_B = TIP_Y - (TIP_Y - 17.75) * K;

/**
 * Bot-message-square: message-square's speech bubble as the robot's head, holding bot's face (eyes, the mouth from
 * 24) with bot's antenna and knob on top. A chatbot or assistant chat. No solid.
 */
export default defineIcon({
  id: 'bot-message-square',
  tier: 'rich',
  tags: ['chatbot', 'assistant', 'ai chat', 'robot', 'support', 'agent'],
  category: 'ai',
  parts: (ctx) => {
    const cy = strokeK(ctx) > 2 ? (TOP + BODY_B) / 2 : (TOP + BODY_B) / 2 - 0.75;
    return {
      bubble: part([bubble(squashed(ctx), SQUARE_REACH, {})], { origin: ctx.p(12, 12) }),
      antenna: part(botAntenna(ctx, TOP, 3), { origin: ctx.p(12, TOP) }),
      face: part(botFace(ctx, cy, 3.75), { origin: ctx.p(12, cy) }),
    };
  },
});
