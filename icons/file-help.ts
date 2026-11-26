import { defineIcon, type Ctx, type Vec } from '@castalia/dsl';
import { smallQuestion } from './circle-help.ts';
import { is16, markedFile, onSheet, placeOnSheet } from './file-check.ts';
import { questionMark, type QuestionSize } from './help.ts';

/**
 * 16: a scaled mark closes its bowl, so the bowl keeps circle-help's 2.5 less a quarter and the hook,
 * stem and dot gap give way instead (8 tall, against circle-help's 9.5).
 */
const SMALL16: QuestionSize = { bowl: 2.25, hook: 0.75, stem: 0, gap: 2.75 };

/** circle-help's question mark (help's construction at `smallQuestion`) centred on `c`, at scale `f`. */
const mark = (ctx: Ctx, c: Vec, f: number) => questionMark(onSheet(ctx, c, f), is16(ctx) ? SMALL16 : smallQuestion(ctx));

/**
 * File-help: the sheet with circle-help's question mark under the fold, full size where it fits and
 * lifted toward the fold (left of it) or shrunk where the floor crowds it (16). No solid.
 */
export default defineIcon({
  id: 'file-help',
  tier: 'standard',
  tags: ['document', 'help', 'question', 'faq', 'support', 'unknown'],
  category: 'files',
  parts: (ctx) => {
    const { c, f } = placeOnSheet(ctx, (q, g) => mark(ctx, q, g), { lo: 0.6, enough: 0.85, top: 9, left: 10 });
    return markedFile(ctx, mark(ctx, c, f), c);
  },
});
