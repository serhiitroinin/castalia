import { defineIcon, type Ctx, type Vec } from '@castalia/dsl';
import { is16 } from './file-check.ts';
import { questionMark, type QuestionSize } from './help.ts';
import { badgedMail } from './mail-open.ts';

/** Question-mark centre (UI units): half a unit right of the mail badge and lifted so the dot stays in the live area. */
const HELP_C: Vec = [19.75, 17.25];

/** help's question mark cut to badge size (circle-help's shape, smaller bowl); at 16 the gap closes a little. */
const badgeQuestion = (ctx: Ctx): QuestionSize =>
  is16(ctx) ? { bowl: 1.75, hook: 0.75, stem: 0, gap: 3 } : { bowl: 1.75, hook: 1, stem: 0, gap: 2.5 };

/** The question mark moved from (12, 12) onto `HELP_C`. */
function cornerQuestion(ctx: Ctx) {
  const [cx, cy] = HELP_C;
  const at = { ...ctx, p: (x: number, y: number) => ctx.p(x - 12 + cx, y - 12 + cy) } as Ctx;
  return questionMark(at, badgeQuestion(ctx));
}

/**
 * Mail-help: mail's envelope with circle-help's question mark at badge size in the lower-right corner, body
 * and flap cut back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'mail-help',
  tier: 'standard',
  tags: ['email', 'envelope', 'question', 'support', 'faq', 'unknown'],
  category: 'communication',
  parts: (ctx) => badgedMail(ctx, cornerQuestion(ctx), HELP_C),
});
