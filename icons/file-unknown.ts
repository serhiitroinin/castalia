import { defineIcon, type Ctx, type Vec } from '@castalia/dsl';
import { badgedFile, FILE_BADGE_C, is16, onSheet } from './file-check.ts';
import { questionMark, type QuestionSize } from './help.ts';

/**
 * help's question mark at badge size: file-help's 16px proportions (bowl 2.25, the hook and stem short,
 * 8 tall), a quarter longer hook from 20. 16: bowl 2 and the dot a further 0.75 down, so the snapped dot
 * stays apart from the hook.
 */
const BADGE_Q = (ctx: Ctx): QuestionSize => (is16(ctx) ? { bowl: 2, hook: 0.75, stem: 0, gap: 3.5 } : { bowl: 2.25, hook: 1, stem: 0, gap: 2.75 });

/** The badge's centre: file-down's arrow column (x 18), its dot kept inside the live area. */
const C: Vec = [FILE_BADGE_C[0], 16.75];

/**
 * File-unknown: an unrecognised file type. The bare sheet with help's question mark as a corner badge
 * over its lower-right corner (file-down's place), the page cut back around it. Unlike file-help, whose
 * question mark is the sheet's content. No solid.
 */
export default defineIcon({
  id: 'file-unknown',
  tier: 'standard',
  tags: ['document', 'unknown', 'unrecognized', 'unsupported', 'missing', 'question'],
  category: 'files',
  parts: (ctx) => badgedFile(ctx, questionMark(onSheet(ctx, C, 1), BADGE_Q(ctx)), C),
});
