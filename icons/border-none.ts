import { defineIcon, dot, geometry, part, path, polygon, type Ctx, type Subpath } from '@castalia/dsl';
import { GRID } from './border-all.ts';
import { dashed, type Dash } from './diamond.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The frame's dashes: one bent round each corner and two on each side, the corners weighted 3 to the sides' 2
 * (triangle-dashed's rhythm), twelve in all, so the edge reads as a dashed line, not square-dashed's eight-piece
 * marquee. At 16 a side keeps one dash, the gaps holding a stroke of ink.
 */
const frameDashes =
  (perSide: number) =>
  (sp: Subpath): Dash[] => {
    const out: Dash[] = [];
    let acc = 0;
    for (const seg of sp.segments) {
      const len = geometry.segLength(seg);
      if (seg.type === 'line') {
        for (let i = 0; i < perSide; i++) out.push({ at: acc + (len * (i + 0.5)) / perSide, weight: 2 });
      } else out.push({ at: acc + len / 2, weight: 3 });
      acc += len;
    }
    return out;
  };

/**
 * Border-none: border-all's cell grid with every border cleared. The frame (square.ts's box, 3–21, reach 5) is a
 * dashed line, the rule convention for "no border"; the middle cross, which carries no border at all, keeps only
 * faint traces: small dots where border-all's dividers cross and at their midpoints (border-all's ticks). The
 * frame stays the heaviest thing, so it reads as a square with its border switched off, not a dot grid. No solid.
 */
export default defineIcon({
  id: 'border-none',
  tier: 'standard',
  tags: ['no border', 'clear borders', 'cells', 'table', 'spreadsheet', 'format'],
  category: 'design',
  parts: (ctx) => {
    const { p, s, r } = ctx;
    const { lo, mid, hi, pitch } = GRID;
    const k = strokeK(ctx);
    const frame = polygon([
      [...p(lo, lo), r.outer],
      [...p(hi, lo), r.outer],
      [...p(hi, hi), r.outer],
      [...p(lo, hi), r.outer],
    ]);
    // Faint dots: two-thirds of the stroke's round cap; at 16 a touch more (0.85), so they still reach a pixel.
    const dr = s(k > 2 ? 0.85 : k / 3);
    const traces = [
      [mid, mid],
      [mid, mid - pitch],
      [mid, mid + pitch],
      [mid - pitch, mid],
      [mid + pitch, mid],
    ].map(([x, y]) => dot(p(x!, y!), dr));
    return {
      frame: part([path(dashed(ctx, frame, frameDashes(k > 2 ? 1 : 2)))]),
      traces: part(traces),
    };
  },
});
