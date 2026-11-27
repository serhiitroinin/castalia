import { defineIcon, type Ctx, type Vec } from '@castalia/dsl';
import { questionMark, type QuestionSize } from './help.ts';
import { badgedUser, is16 } from './user-plus.ts';

/** Question-mark centre (UI units): mail-help's, right of the badge and lifted so the dot stays in the live area. */
const HELP_C: Vec = [19.75, 17.25];

/** mail-help's badge question mark (it exports none; copied): circle-help's shape, smaller bowl. */
const badgeQuestion = (ctx: Ctx): QuestionSize =>
  is16(ctx) ? { bowl: 1.75, hook: 0.75, stem: 0, gap: 3 } : { bowl: 1.75, hook: 1, stem: 0, gap: 2.5 };

/** The question mark moved from (12, 12) onto `HELP_C`. */
function cornerQuestion(ctx: Ctx) {
  const [cx, cy] = HELP_C;
  const at = { ...ctx, p: (x: number, y: number) => ctx.p(x - 12 + cx, y - 12 + cy) } as Ctx;
  return questionMark(at, badgeQuestion(ctx));
}

/**
 * User-help: user-plus's person with mail-help's question mark in the lower-right corner, the right shoulder cut
 * back around it with the badge gap. An unknown person, a guest, support. No solid.
 */
export default defineIcon({
  id: 'user-help',
  tier: 'standard',
  tags: ['person', 'question', 'unknown', 'guest', 'support', 'account'],
  category: 'people',
  parts: (ctx) => badgedUser(ctx, cornerQuestion(ctx), HELP_C),
});
