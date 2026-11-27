import { defineIcon, elementGeometry, geometry as G, line, modifierGlyph, part, path, type Ctx, type Element } from '@castalia/dsl';
import { TEXT } from './align-left.ts';

/**
 * The list-* rows (UI units, centrelines): align-left's four text rows (y 4.5 / 9.5 / 14.5 / 19.5, x 3.25–20.75),
 * all full, with the lower two cut short to one shared end so the corner mark has the bottom-right quadrant: the
 * end is the furthest right both rows stay the badge gap (a stroke at 16, where that is wider) clear of the
 * mark's ink. Rows and mark each ship as one path, so the lean budget of 4 holds.
 */
export function listRows(ctx: Ctx, mark: readonly Element[]) {
  const { p, s, grid, stroke } = ctx;
  const gap = Math.max(grid.badge.gap, stroke);
  const ink = mark.flatMap((el) => {
    if (el.kind === 'dot') return [{ q: el.c, r: el.r ?? grid.dot }];
    return elementGeometry(el, grid).flatMap((sp) => {
      const L = G.subpathLength(sp);
      const n = Math.max(2, Math.ceil(L / 0.1));
      return Array.from({ length: n + 1 }, (_, i) => ({ q: G.subpathPointAt(sp, (i / n) * L), r: stroke / 2 }));
    });
  });
  const clear = (x: number, y: number) => ink.every((m) => G.dist(p(x, y), m.q) >= m.r + gap + stroke / 2);
  const [y1, y2, y3, y4] = TEXT.ys;
  let end = TEXT.x1;
  while (end > TEXT.x0 && !(clear(end, y3!) && clear(end, y4!))) end -= 0.05;
  end = Math.floor(end * 4) / 4;
  const rows = [line(p(TEXT.x0, y1!), p(TEXT.x1, y1!)), line(p(TEXT.x0, y2!), p(TEXT.x1, y2!)), line(p(TEXT.x0, y3!), p(end, y3!)), line(p(TEXT.x0, y4!), p(end, y4!))];
  void s;
  return {
    rows: part([path(G.subpathsToD(rows.flatMap((r) => elementGeometry(r, grid))))]),
    mark: part([path(G.subpathsToD(mark.filter((m) => m.kind !== 'dot').flatMap((m) => elementGeometry(m, grid)))), ...mark.filter((m) => m.kind === 'dot')]),
  };
}

/** List-plus: four list rows with the rulebook plus at the corner badge (18 18, arms 3). No solid. */
export default defineIcon({
  id: 'list-plus',
  tier: 'lean',
  tags: ['add to list', 'add item', 'list', 'new', 'insert', 'plus'],
  category: 'text-editing',
  parts: (ctx) => listRows(ctx, modifierGlyph('plus', ctx.grid)),
});
