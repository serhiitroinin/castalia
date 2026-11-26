import { defineIcon, type Vec } from '@castalia/dsl';
import { exclamation } from './circle-alert.ts';
import { knocked, markedFile, onSheet, placeOnSheet } from './file-check.ts';

/** triangle-alert's stem (4.5) at full size; the dot gap stays book-alert's 3 so the dot never closes up. */
const STEM = 4.5;
const GAP = 3.05;
const MIN_GAP = 3;

/** circle-alert's exclamation centred on `c`, its stem `f` of full length. */
const mark = (ctx: Parameters<typeof exclamation>[0], c: Vec, f: number) =>
  exclamation(onSheet(ctx, c), STEM * f, Math.max(MIN_GAP, GAP * f));

/**
 * File-alert: file-check's sheet with circle-alert's exclamation centred under the fold, the stem
 * shortened (never the dot gap) and the mark lifted toward the fold where the floor crowds it (16).
 * Solid: the filled sheet with the mark cut out.
 */
export default defineIcon({
  id: 'file-alert',
  tier: 'standard',
  tags: ['document', 'warning', 'error', 'exclamation', 'attention', 'problem'],
  category: 'files',
  solid: true,
  parts: (ctx) => {
    const { c, f } = placeOnSheet(ctx, (q, g) => mark(ctx, q, g), { lo: 0.5, enough: 0.75, top: 8, left: 9 });
    return markedFile(ctx, knocked(ctx, mark(ctx, c, f)), c);
  },
});
