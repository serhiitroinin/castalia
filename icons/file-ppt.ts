import { defineIcon, line, roundedRect, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { FILE, is16, markedFile, strokeK } from './file-check.ts';

/**
 * The slide on its easel (UI units, centrelines), slideshow's screen and splayed legs shrunk onto the sheet.
 * From 20: a landscape squircle (reach 2) two strokes in from the page's sides and under the fold's floor,
 * its legs leaving its floor a quarter of its width either side of centre and splaying out 0.4 per unit
 * down, 2.5 long, feet a stroke and a half above the page's floor. At 16 the room is fixed by hand: a 6 × 4.5
 * board (reach 1.5, its counter one stroke tall) and 1.5 legs splayed 1:1 from 1.5 off centre, the most the
 * fold and the page's floor leave.
 */
function slide(ctx: Ctx): { els: Element[]; c: Vec } {
  const { p, s } = ctx;
  const g = 2 * strokeK(ctx);
  const l = is16(ctx) ? 9 : FILE.l + g;
  const r = is16(ctx) ? 15 : FILE.r - g;
  const t = is16(ctx) ? 12 : FILE.foldY + g;
  const foot = is16(ctx) ? 18 : FILE.b - 1.5 * strokeK(ctx);
  const b = foot - (is16(ctx) ? 1.5 : 2.5);
  const reach = is16(ctx) ? 1.5 : 2;
  const top = is16(ctx) ? 1.5 : (r - l) / 4;
  const splay = is16(ctx) ? 1 : 0.4;
  return {
    els: [
      roundedRect(...p(l, t), s(r - l), s(b - t), s(reach)),
      ...[-1, 1].map((d) => line(p(12 + d * top, b), p(12 + d * (top + splay * (foot - b)), foot))),
    ],
    c: [12, (t + FILE.b) / 2],
  };
}

/**
 * File-ppt: a presentation. The sheet with slideshow's metaphor shrunk onto it: an empty landscape slide on
 * two splayed legs, as large as the room under the fold allows. No chart (a chart reads as a report) and no
 * letters. No solid.
 */
export default defineIcon({
  id: 'file-ppt',
  tier: 'standard',
  tags: ['document', 'presentation', 'slides', 'powerpoint', 'keynote', 'deck'],
  category: 'files',
  parts: (ctx) => {
    const { els, c } = slide(ctx);
    return markedFile(ctx, els, c);
  },
});
