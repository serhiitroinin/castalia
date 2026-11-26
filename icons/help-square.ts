import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { smallQuestion } from './circle-help.ts';
import { questionMark } from './help.ts';
import { arrowBox } from './square-arrow-right.ts';

/**
 * The box has more room than the ring (as with square-arrow-right's longer shaft): from 20px the mark grows
 * to bowl 3.5; 16px keeps circle-help's mark so it clears the box by a stroke.
 */
const boxQuestion = (ctx: Ctx) =>
  ctx.stroke / ctx.s(1) > 2 ? smallQuestion(ctx) : { bowl: 3.5, hook: 1.5, stem: 0.75, gap: 3.5 };

/** square-check's box holding help's question mark. No solid (research/concepts.json). */
export default defineIcon({
  id: 'help-square',
  tier: 'lean',
  tags: ['help', 'question', 'faq', 'support', 'square', 'hint'],
  category: 'status',
  parts: (ctx) => ({ box: arrowBox(ctx), mark: part(questionMark(ctx, boxQuestion(ctx))) }),
});
