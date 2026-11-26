import { defineIcon, type Ctx } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { ringMedia } from './circle-play.ts';
import { questionMark, type QuestionSize } from './help.ts';

/** help's question mark sized into a ring or box: bowl 3 at 20 and up; tighter at 16 so it clears by a stroke. */
export const smallQuestion = (ctx: Ctx): QuestionSize =>
  ctx.stroke / ctx.s(1) > 2 ? { bowl: 2.5, hook: 1, stem: 0.5, gap: 3 } : { bowl: 3, hook: 1.25, stem: 0.5, gap: 3 };

/** circle-play's ring holding help's question mark. Solid: filled disc, question mark cut out. */
export default defineIcon({
  id: 'circle-help',
  tier: 'lean',
  tags: ['help', 'question', 'faq', 'support', 'info', 'hint'],
  category: 'status',
  solid: true,
  parts: (ctx) => ringMedia(ctx, questionMark(ctx, smallQuestion(ctx))),
  motion: { recipes: [drawOn(['ring', 'mark'])] },
});
