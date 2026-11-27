import { defineIcon, elementGeometry, geometry as G, part, path, type Ctx } from '@castalia/dsl';
import { placed } from './pencil-off.ts';

const q = (v: number) => Math.round(v * 1e4) / 1e4;

/**
 * The ruler lying flat (UI units, centrelines): x 2–22, y 7–17, corner reach 1.5 (pencil-ruler's ruler, alone, deeper
 * since it has the canvas to itself, and level, not slanted).
 */
const RULER = 'M3.5 7H20.5A1.5 1.5 0 0 1 22 8.5V15.5A1.5 1.5 0 0 1 20.5 17H3.5A1.5 1.5 0 0 1 2 15.5V8.5A1.5 1.5 0 0 1 3.5 7Z';

/**
 * Ticks hang from the top edge (y 7), pencil-ruler's rhythm: centred on a middle tick at x 12, one pitch apart (3, or
 * two strokes where wider), none within two strokes of the ends; long ticks (to y 12) alternate with short (to
 * y 9.75) from 20px, all 3.5 long at 16.
 */
function ticks({ stroke, s }: Ctx): string[] {
  const k = stroke / s(1);
  const pitch = Math.max(3, 2 * k);
  const out: string[] = [];
  for (let i = -6; i <= 6; i++) {
    const x = 12 + i * pitch;
    if (x < 2 + 2 * k || x > 22 - 2 * k) continue;
    const y = k > 2 ? 10.5 : i % 2 === 0 ? 12 : 9.75;
    out.push(`M${q(x)} 7V${y}`);
  }
  return out;
}

/** Ruler: a straight ruler lying level, a row of long and short ticks hanging from its upper edge. No solid. */
export default defineIcon({
  id: 'ruler',
  tier: 'standard',
  tags: ['measure', 'length', 'size', 'dimensions', 'scale', 'distance'],
  category: 'design',
  parts: (ctx) => {
    const { grid, p } = ctx;
    const body = placed(ctx, RULER, { rotate: 0 });
    const marks = path(G.subpathsToD(ticks(ctx).flatMap((d) => elementGeometry(placed(ctx, d, { rotate: 0 }), grid))));
    return { ruler: part([body, marks], { origin: p(12, 12) }) };
  },
});
