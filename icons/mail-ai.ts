import { defineIcon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { sparkle, sparkles } from './camera-ai.ts';
import { badgedMail } from './mail-open.ts';

/**
 * camera-ai's sparkles as the mail's corner badge (UI units): the large star low in the corner, the small one
 * 3.25 up and right of it, a step inside the envelope's right wall. At 16 the pair would close into blobs,
 * and at 20 the small one's dot reads as a broken-off end of the wall, so one larger star (as message-ai)
 * sits in the corner there.
 */
export function mailSparkles(ctx: Ctx): Element[] {
  const k = ctx.stroke / ctx.s(1);
  if (k > 1.6) return [sparkle(ctx, [18.5, 18.5], 3.5)];
  const c: Vec = [17.25, 19.25];
  return sparkles(ctx, c, 2.5, 3.25);
}

/**
 * Mail-ai: mail's envelope with camera-ai's sparkles as the corner badge, body and flap cut back around them
 * with the badge gap. AI-written or smart mail. No solid.
 */
export default defineIcon({
  id: 'mail-ai',
  tier: 'standard',
  tags: ['email', 'envelope', 'ai', 'sparkles', 'smart reply', 'assistant'],
  category: 'communication',
  parts: (ctx) => badgedMail(ctx, mailSparkles(ctx)),
});
