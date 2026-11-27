import { defineIcon, elementGeometry, geometry as G, part, path, type Ctx, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { placed } from './pencil-off.ts';

const q = (v: number) => Math.round(v * 1e4) / 1e4;

/**
 * The ruler, authored lying flat about the canvas centre (UI units, centrelines): x 1.5–22.5, y 9–15, corner reach
 * 1.5, turned 45° clockwise so it runs top left to bottom right. Its midline guards the pencil's cut.
 */
const RULER = 'M3 9H21A1.5 1.5 0 0 1 22.5 10.5V13.5A1.5 1.5 0 0 1 21 15H3A1.5 1.5 0 0 1 1.5 13.5V10.5A1.5 1.5 0 0 1 3 9Z';
const MIDLINE = 'M1.5 12H22.5';

/**
 * Ticks hang from the ruler's top edge (y 9), centred on the middle tick at x 12, one pitch apart: two strokes at 16
 * and 20 (a stroke of air between), 3 at 24 and Display, where they alternate long (to y 11.75) and short (to y 10.5).
 * None comes within two strokes of the ruler's ends. At 16 they are all 2.25 long.
 */
function ticks({ stroke, s }: Ctx): string[] {
  const k = stroke / s(1);
  const pitch = Math.max(3, 2 * k);
  const out: string[] = [];
  for (let i = -6; i <= 6; i++) {
    const x = 12 + i * pitch;
    if (x < 1.5 + 2 * k || x > 22.5 - 2 * k) continue;
    const y = k > 2 ? 11.25 : i % 2 === 0 ? 11.75 : 10.5;
    out.push(`M${q(x)} 9V${y}`);
  }
  return out;
}

/**
 * A long pencil in pencil.ts's shape (UI units, upright and pointing left), turned 45° the other way so it runs bottom
 * left to top right: a body 6 across (y 9–15) with a round end (centre x 21.5), a sharpened point from x 3.2 to a soft
 * tip at x -1.3, and the band where the point is sharpened. It runs 26 long so both ends clear the ruler.
 */
const PENCIL = 'M3.2 9H21.5A3 3 0 0 1 21.5 15H3.2L-1.3 12.69A.8.8 0 0 1 -1.3 11.31Z';
const POINT_BAND = 'M3.2 9V15';

/**
 * Pencil-ruler: the two drafting tools crossed in an X. The ruler lies on top, whole, its row of ticks on the upper
 * edge; the pencil passes under it, cut back around the ruler with the badge gap (`clearOf`), leaving the sharpened
 * point bottom left and the round end top right. Pieces under two strokes go. No solid.
 */
export default defineIcon({
  id: 'pencil-ruler',
  tier: 'standard',
  tags: ['draw', 'design', 'drafting', 'sketch', 'tools', 'measure'],
  category: 'text-editing',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const turn = { rotate: 45 };
    const ruler = placed(ctx, RULER, turn);
    const pencil = [placed(ctx, PENCIL), placed(ctx, POINT_BAND)];
    const kept = clearOf(ctx, pencil, [ruler, placed(ctx, MIDLINE, turn)]).flatMap((el): Element[] => {
      if (el.kind !== 'path') return [el];
      const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
      return sps.length ? [path(G.subpathsToD(sps), el.options)] : [];
    });
    return {
      pencil: part(kept, { origin: p(12, 12) }),
      ruler: part([ruler, path(G.subpathsToD(ticks(ctx).flatMap((d) => elementGeometry(placed(ctx, d, turn), grid))))]),
    };
  },
});
