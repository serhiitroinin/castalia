import { elementGeometry, geometry as G, line, part, path, type Ctx, type Element, type GridTokens } from '@castalia/dsl';

/**
 * The list family's rows (UI units, centrelines): three rows 7 apart (y 5, 12, 19), x 3.25–20.75. Every list-*
 * and playlist* icon draws these: list.ts leads them with per-row markers; the corner-mark icons (list-plus,
 * list-check, list-music, list-search, list-video, playlist, playlist-plus) cut the rows short around a mark at the
 * bottom right with `cornerRows`.
 */
export const ROWS = { ys: [5, 12, 19], x0: 3.25, x1: 20.75 } as const;

/** Several strokes shipped as one path (the lean budget counts elements; joined strokes never count as a merge). */
export const one = (grid: GridTokens, els: readonly Element[]): Element =>
  path(G.subpathsToD(els.flatMap((el) => elementGeometry(el, grid))));

/**
 * The rows with a corner `mark` (drawn bottom right, at the rulebook badge for list-*, at playlist's larger slot for
 * playlist*): every row the mark reaches is cut short to one shared end, the furthest right that all of them stay
 * the badge gap (a stroke at 16, where that is wider) clear of the mark's ink, on quarter steps. Rows and mark each
 * ship as one path (the mark's dots stay dots; a lone mark element stays as drawn, fill included), so the lean budget holds. Returns `rows` and `mark` parts.
 */
export function cornerRows(ctx: Ctx, mark: readonly Element[]) {
  const { p, grid, stroke } = ctx;
  const gap = Math.max(grid.badge.gap, stroke);
  const ink = mark.flatMap((el) => {
    if (el.kind === 'dot') return [{ q: el.c, r: el.r ?? grid.dot }];
    return elementGeometry(el, grid).flatMap((sp) => {
      const L = G.subpathLength(sp);
      const n = Math.max(2, Math.ceil(L / 0.1));
      return Array.from({ length: n + 1 }, (_, i) => ({ q: G.subpathPointAt(sp, (i / n) * L), r: stroke / 2 }));
    });
  });
  // A row point is clear when its round cap stays the gap off every bit of the mark's ink.
  const clear = (x: number, y: number) => ink.every((m) => G.dist(p(x, y), m.q) >= m.r + gap + stroke / 2);
  // A row is clear up to `to` when every point of it from the left end (sampled every quarter unit) is.
  const clearTo = (to: number, y: number) => {
    for (let x = ROWS.x0; x < to; x += 0.25) if (!clear(x, y)) return false;
    return clear(to, y);
  };
  // A row the mark reaches anywhere along its length is cut, short of the mark's leftmost ink on it.
  const reached = ROWS.ys.filter((y) => !clearTo(ROWS.x1, y));
  let end: number = ROWS.x1;
  while (end > ROWS.x0 && !reached.every((y) => clearTo(end, y))) end -= 0.05;
  end = Math.floor(end * 4) / 4;
  const rows = ROWS.ys.map((y) => line(p(ROWS.x0, y), p(reached.includes(y) ? end : ROWS.x1, y)));
  const strokes = mark.filter((m) => m.kind !== 'dot');
  return {
    rows: part([one(grid, rows)]),
    mark: part([...(strokes.length > 1 ? [one(grid, strokes)] : strokes), ...mark.filter((m) => m.kind === 'dot')]),
  };
}
