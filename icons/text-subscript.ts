import { defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { TEXT } from './align-left.ts';
import { scriptGlyph, strokeK, type Script } from './type.ts';

/**
 * The script glyph over text (UI units, centrelines): subscript's T-and-2 shrunk into the band 3–13.25, over
 * align-left's rows: a full row at 17.25 and a short one at 21 from 20px; one full row at 19 at 16, where two
 * rows and the glyph can't keep a stroke of air between them.
 */
export function scriptOverText(ctx: Ctx, mode: Script) {
  const { p } = ctx;
  const { letter, mark } = scriptGlyph(ctx, mode, 3, 13.25);
  const rows = strokeK(ctx) > 2 ? [line(p(TEXT.x0, 19), p(TEXT.x1, 19))] : [line(p(TEXT.x0, 17.25), p(TEXT.x1, 17.25)), line(p(TEXT.x0, 21), p(TEXT.x0 + TEXT.short, 21))];
  return { letter: part(letter), mark: part(mark), lines: part(rows) };
}

/** Text-subscript: the subscript glyph over lines of text. No solid. */
export default defineIcon({
  id: 'text-subscript',
  tier: 'standard',
  tags: ['subscript', 'index', 'formula', 'text', 'format', 'typography'],
  category: 'text-editing',
  parts: (ctx) => scriptOverText(ctx, 'sub'),
});
