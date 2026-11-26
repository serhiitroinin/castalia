import { defineIcon, part, path, polygon, transformPath, type Ctx, type Element } from '@castalia/dsl';

/**
 * The note (UI units, centrelines): an 18 square (3–21) with the container reach `r.outer` at three corners,
 * its bottom-right corner cut from (21, `cut`) to (`cut`, 21) and folded up: file's fold turned to the
 * bottom right (a quarter round of radius 2.2, file.ts's), so the set's page and note share one fold.
 */
export const NOTE = { l: 3, t: 3, r: 21, b: 21, cut: 14.5, foldR: 2.2 } as const;

/** The note's outline: one closed squircle polygon with the folded corner cut. */
export function notePad({ p, r }: Ctx): Element {
  const { l, t, r: right, b, cut } = NOTE;
  return polygon([[...p(l, t), r.outer], [...p(right, t), r.outer], p(right, cut), p(cut, b), [...p(l, b), r.outer]]);
}

/** The fold: in from the cut's right end, a quarter round, down to the bottom edge. */
export function noteFold({ s }: Ctx): Element {
  const { r: right, b, cut, foldR: k } = NOTE;
  return path(transformPath(`M${right} ${cut}H${cut + k}a${k} ${k} 0 0 0 -${k} ${k}V${b}`, { scale: s(1) }));
}

/**
 * Sticky-note: a square note with its bottom-right corner folded up (file's fold, turned), and two written
 * lines (the long one from 20px, the short one from 24px). No solid.
 */
export default defineIcon({
  id: 'sticky-note',
  tier: 'standard',
  tags: ['memo', 'post-it', 'reminder', 'note', 'annotation', 'todo'],
  category: 'files',
  parts: (ctx) => {
    const { p } = ctx;
    return {
      note: part([notePad(ctx), noteFold(ctx)]),
      text: part([
        path(`M${p(7, 8).join(' ')}H${p(17, 8)[0]}`, { min: 20 }),
        path(`M${p(7, 11.5).join(' ')}H${p(12.5, 11.5)[0]}`, { min: 24 }),
      ]),
    };
  },
});
