import { defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';
import { bubble, bubbleSlot } from './message.ts';

/**
 * A short voice waveform in message's slot (UI units, half-heights of vertical bars about the slot centre).
 * 24: five bars 3 apart, tallest in the middle; 20 and 16: three bars 4.5 apart, so each gap stays a
 * stroke of air. Every bar stays inside the slot's height (a stroke of air to the bubble).
 */
export function bubbleWave(ctx: Ctx): Element[] {
  const { p } = ctx;
  const slot = bubbleSlot(ctx);
  const [cx, cy] = slot.c;
  const k = ctx.stroke / ctx.s(1);
  const bars: readonly (readonly [number, number])[] =
    k <= 1.6
      ? [
          [-6, 1],
          [-3, 2.75],
          [0, 4.25],
          [3, 2],
          [6, 1],
        ]
      : [
          [-4.5, 1.25],
          [0, Math.min(3.75, slot.hy)],
          [4.5, 1.75],
        ];
  return bars.map(([dx, h]) => line(p(cx + dx, cy - h), p(cx + dx, cy + h)));
}

/** Voice-message: message's speech bubble holding a short voice waveform. Outline only. */
export default defineIcon({
  id: 'voice-message',
  tier: 'standard',
  tags: ['voice note', 'audio message', 'voice chat', 'speech bubble', 'chat', 'waveform'],
  category: 'communication',
  parts: (ctx) => ({
    bubble: part([bubble(ctx, 5, {})], { origin: ctx.p(12, 12) }),
    wave: part(bubbleWave(ctx), { origin: ctx.p(12, 10.25) }),
  }),
});
