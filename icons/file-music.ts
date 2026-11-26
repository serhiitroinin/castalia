import { defineIcon, dot, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { is16, knocked, markedFile, placeOnSheet, strokeK } from './file-check.ts';

/**
 * The beamed pair drawn for the sheet (UI units): two round heads (dots, r 1.75; 1.5 at 16) 6 apart (5.5
 * at 16), the right one `RISE` higher, stems rising from each head's right edge to one beam that climbs
 * with the heads (eighth-notes' layout, its soft beam corners at reach 1.5). eighth-notes shrunk this far
 * closes its oval heads into smudges, so the heads here are solid from the start. Only the stems give way
 * to the room (`f` of `STEM`); the heads and their spacing never shrink.
 */
const STEM = 8.5;

function notes(ctx: Ctx, c: Vec, f: number): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const small = k > 1.6;
  const headR = small ? 1.5 : 1.75;
  const gap = is16(ctx) ? 4.25 : small ? 4.5 : 5;
  const RISE = small ? 0 : 1;
  const stem = STEM * f;
  const sx = headR - k / 2;
  // Box: x from -headR to gap + sx, y from the right beam (-stem - RISE) to the left head's foot (headR).
  const ox = c[0] - (gap + sx - headR) / 2;
  const oy = c[1] - (Math.max(headR, headR - RISE) - stem - Math.max(RISE, 0)) / 2;
  const L: Vec = [ox, oy];
  const R: Vec = [ox + gap, oy - RISE];
  return [
    dot(p(...L), s(headR)),
    dot(p(...R), s(headR)),
    polyline([p(L[0] + sx, L[1]), [...p(L[0] + sx, L[1] - stem), s(1.5)], [...p(R[0] + sx, R[1] - stem), s(1.5)], p(R[0] + sx, R[1])]),
  ];
}

/**
 * File-music: the sheet with a beamed pair of notes (two round heads under one beam) under the fold. file-
 * audio carries eighth-note's single flagged quaver; the beamed pair keeps the two apart. Solid: the filled
 * sheet with the notes cut out.
 */
export default defineIcon({
  id: 'file-music',
  tier: 'standard',
  tags: ['document', 'music', 'song', 'notes', 'track', 'mp3'],
  category: 'files',
  solid: true,
  parts: (ctx) => {
    const { c, f } = placeOnSheet(ctx, (q, g) => notes(ctx, q, g), { lo: 0.3, enough: 0.9, top: 8, left: 8.5 });
    return markedFile(ctx, knocked(ctx, notes(ctx, c, f)), c);
  },
});
