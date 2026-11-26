import { defineIcon, line, part, path, polygon, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { strokeK } from './file-check.ts';

/**
 * The sticky note (UI units, centrelines): square-check's squircle square (3–21, reach 5) with its
 * bottom-right corner peeled. The corner is cut from (right, `foldY`) to (`foldX`, bottom) and the peel
 * drawn inside it as file.ts draws its fold, mirrored to the foot: up from the cut's left end, a quarter
 * round of radius `foldR`, across to the right edge. The fold is file.ts's size (6 along each edge).
 */
export const NOTE = { l: 3, t: 3, size: 18, fold: 6, foldR: 2.2 } as const;

/** The note at scale `f` with its top-left corner at `o` (UI units): outline and peel. */
export function notePaper({ p, s }: Ctx, o: Vec = [NOTE.l, NOTE.t], f = 1): Element[] {
  const [x0, y0] = o;
  const n = NOTE.size * f;
  const fold = NOTE.fold * f;
  const R = NOTE.foldR * f;
  const r = x0 + n;
  const b = y0 + n;
  const reach = s(f < 1 ? 3.5 : 5);
  const outline = polygon([p(r, b - fold), [...p(r, y0), reach], [...p(x0, y0), reach], [...p(x0, b), reach], p(r - fold, b)]);
  const d = `M${r - fold} ${b}V${b - fold + R}a${R} ${R} 0 0 1 ${R} ${-R}H${r}`;
  return [outline, path(transformPath(d, { scale: s(1) }))];
}

/**
 * Text lines from x 7, in the band above the peel: a full one and a short one under it. 24 and 20:
 * 4 apart from y 8. 16: 4.5 apart, inset to keep a stroke of ink clear of the edges.
 */
export function noteText(ctx: Ctx): Element[] {
  const { p } = ctx;
  const k = strokeK(ctx);
  const [l, r, y1, y2, short] = k > 2 ? [7.5, 16.5, 7.5, 12, 12.5] : k > 1.6 ? [7, 17, 7.5, 11.75, 12.5] : [7, 17, 7.5, 11.5, 12.5];
  return [line(p(l, y1), p(r, y1)), line(p(l, y2), p(short, y2))];
}

/**
 * Note: a single sticky note, a squircle square with its bottom-right corner peeling up, and two lines of
 * writing. The anchor for notes.
 */
export default defineIcon({
  id: 'note',
  tier: 'standard',
  tags: ['sticky', 'memo', 'reminder', 'post-it', 'annotation', 'paper'],
  category: 'files',
  parts: (ctx) => ({ paper: part(notePaper(ctx)), text: part(noteText(ctx)) }),
});
