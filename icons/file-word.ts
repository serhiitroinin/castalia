import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { FILE, markedFile, sheetGap, strokeK } from './file-check.ts';

/**
 * A justified paragraph (UI units): lines a stroke clear of the page's sides, all the same length but the
 * last, which stops at a little over half. The last line sits a stroke above the floor; the lines above it
 * step up two strokes (at least 3) apiece for as long as they keep clear of the fold (a half unit of slack,
 * so 16 holds two lines): three lines at 24, two at 20 and 16.
 */
function paragraph(ctx: Ctx): Element[] {
  const { p } = ctx;
  const k = strokeK(ctx);
  const l = FILE.l + 2 * k;
  const r = FILE.r - 2 * k;
  const step = Math.max(3, 2 * k);
  const rows: number[] = [];
  for (let y = FILE.b - 2 * k; rows.length < 4; y -= step) {
    if (rows.length && sheetGap(ctx, [line(p(l, y), p(r, y))]) < k - 0.5) break;
    rows.push(y);
  }
  const short = l + (r - l) * 0.55;
  return rows.map((y, i) => line(p(l, y), p(i === 0 ? short : r, y)));
}

/**
 * File-word: a word-processor document. The sheet holding a justified paragraph: full-width lines that end
 * flush on the right, the last line short. Unlike file.ts's ragged lines and file-excel's ruled table. No
 * letters (labels are not drawn). No solid.
 */
export default defineIcon({
  id: 'file-word',
  tier: 'standard',
  tags: ['document', 'docx', 'text', 'writing', 'word processor', 'paragraph'],
  category: 'files',
  parts: (ctx) => markedFile(ctx, paragraph(ctx), [12, 15.5]),
});
