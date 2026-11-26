import { defineIcon, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { noteParts, stemFoot } from './eighth-note.ts';
import { markedFile, onSheet, placeOnSheet } from './file-check.ts';

/** eighth-note's placement (UI units): head centre, stem top; the note's box centres on (11.2, 11.7). */
const HEAD_C: Vec = [8.5, 17.75];
const TOP = 2.75;
const BOX_C: Vec = [11.2, 11.7];

/** eighth-note whole (head, stem, flag) with its box centred on `c`, at scale `f`. */
function note(ctx: Ctx, c: Vec, f: number): Element[] {
  const at = onSheet(ctx, [c[0] + (12 - BOX_C[0]) * f, c[1] + (12 - BOX_C[1]) * f], f);
  const { p } = at;
  const [sx] = stemFoot(...HEAD_C);
  const [a, b] = p(sx, TOP);
  const [c1x, c1y] = p(sx + 0.5, TOP + 3.75);
  const [c2x, c2y] = p(sx + 6.25, TOP + 3.75);
  const [ex, ey] = p(sx + 5.25, TOP + 10);
  return [...noteParts(at, ...HEAD_C, TOP), path(`M${a} ${b}C${c1x} ${c1y} ${c2x} ${c2y} ${ex} ${ey}`)];
}

/**
 * File-audio: the sheet with eighth-note's quaver (head, stem, flag) shrunk onto it, as large as the room
 * under the fold allows. Audio file, recording, song. No solid.
 */
export default defineIcon({
  id: 'file-audio',
  tier: 'standard',
  tags: ['document', 'music', 'sound', 'song', 'recording', 'note'],
  category: 'files',
  parts: (ctx) => {
    const { c, f } = placeOnSheet(ctx, (q, g) => note(ctx, q, g), { enough: 0.6, top: 8, left: 9 });
    return markedFile(ctx, note(ctx, c, f), c);
  },
});
