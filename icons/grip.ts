import { defineIcon, part, path, type Ctx, type Element, type Vec } from '@castalia/dsl';

/**
 * Grip dots (UI units): ink radius 1.5 (dots.ts's menu discs are 2), pitch 6 (a whole 4px at 16, so every
 * disc lands on the same pixel phase): a 3-wide grid spans 4.5–19.5 with 3 of air between discs. Smaller
 * and tighter than the menu dots: a field of texture to grab, not three things to count.
 */
export const GRIP = { r: 1.5, pitch: 6 } as const;

/**
 * One row (or column) of grip dots as a single stroke path, one closed subpath per disc: a circle whose
 * centreline sits half a stroke inside the disc's ink edge, plus a zero-length centre point when the stroke
 * is too thin to close the middle (Display). One element per row keeps the lean budget, as loader's spoke
 * pairs do, and the ink is the same filled disc a `dot` draws.
 */
export function gripRow({ s, hw }: Ctx, centres: readonly Vec[]): Element {
  const R = s(GRIP.r);
  const rc = Math.max(R - hw, 0.01);
  const f = (n: number) => +n.toFixed(4);
  const d = centres
    .map(([x, y]) => {
      const ring = `M${f(x)} ${f(y - rc)}a${f(rc)} ${f(rc)} 0 1 1 0 ${f(2 * rc)}a${f(rc)} ${f(rc)} 0 1 1 0 ${f(-2 * rc)}Z`;
      return rc > hw ? `${ring}M${f(x)} ${f(y)}h0` : ring;
    })
    .join('');
  return path(d);
}

/** Offsets (in pitches) of `n` dots centred on 12. */
const offsets = (n: number): number[] => Array.from({ length: n }, (_, i) => i - (n - 1) / 2);

/** A `cols` × `rows` grid of grip dots centred on the canvas, one path per row (`byColumn`: per column). */
export function gripGrid(ctx: Ctx, cols: number, rows: number, byColumn = false): Element[] {
  const { p } = ctx;
  const at = (i: number, j: number): Vec => p(12 + i * GRIP.pitch, 12 + j * GRIP.pitch);
  return byColumn
    ? offsets(cols).map((i) => gripRow(ctx, offsets(rows).map((j) => at(i, j))))
    : offsets(rows).map((j) => gripRow(ctx, offsets(cols).map((i) => at(i, j))));
}

/**
 * Grip: a 3 × 3 grid of small dots (the app-grid / grab convention; grip-horizontal and grip-vertical are
 * its 3 × 2 and 2 × 3 cuts). An abstract mark: glyph, no solid.
 */
export default defineIcon({
  id: 'grip',
  tier: 'lean',
  glyph: true,
  tags: ['drag', 'handle', 'grab', 'move', 'apps', 'grid'],
  category: 'navigation',
  parts: (ctx) => ({ grip: part(gripGrid(ctx, 3, 3), { origin: ctx.p(12, 12) }) }),
});
