import { defineIcon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { sparkle, sparkles } from './camera-ai.ts';
import { bubble, bubbleMedia, bubbleSlot } from './message.ts';

/**
 * camera-ai's sparkles cluster in message's slot (centre (12, 10.25)): the large star a little left of and
 * below the centre, the small one (a dot at 20) up and right of it, the pair centred as a group. At 16 the
 * pair would close into blobs, so one larger star (as file-ai) sits on the slot centre.
 */
export function bubbleSparkles(ctx: Ctx): Element[] {
  const k = ctx.stroke / ctx.s(1);
  const [cx, cy] = bubbleSlot(ctx).c;
  if (k > 2) return [sparkle(ctx, [cx, cy], 4.25)];
  const { R, off } = k > 1.6 ? { R: 3.75, off: 3.75 } : { R: 4.25, off: 4 };
  const c: Vec = [cx - off / 2 + 0.25, cy + off / 2 - 0.5];
  return sparkles(ctx, c, R, off);
}

/** Message-ai: message's bubble holding camera-ai's sparkles. An AI chat or assistant reply. No solid. */
export default defineIcon({
  id: 'message-ai',
  tier: 'standard',
  tags: ['chat', 'ai', 'assistant', 'sparkles', 'chatbot', 'generative'],
  category: 'communication',
  parts: (ctx) => bubbleMedia(bubble(ctx), bubbleSparkles(ctx)),
});
