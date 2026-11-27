import { defineIcon, elementGeometry, geometry as G, part, path, type Ctx, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { PENCIL, pencilBand, pencilBody, placed } from './pencil.ts';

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
 * A long pencil: pencil.ts's pencil (UI units, upright and pointing left; same width, point and round end) slid 4
 * toward the point and stretched 7.26 at the round end, so it runs about 25.5 long and both ends clear the ruler:
 * the sharpened point bottom left (shoulders at x 3.4), the round end top right (centre x 21.3), both inside the
 * live area at every size. The shoulder band
 * marks where the point is sharpened.
 */
const SHIFT = 3.4 - PENCIL.shoulder;
const PENCIL_LONG = pencilBody({ shift: SHIFT, stretch: 21.3 - (PENCIL.end + SHIFT) });
const POINT_BAND = pencilBand(PENCIL.shoulder + SHIFT);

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
    const pencil = [placed(ctx, PENCIL_LONG), placed(ctx, POINT_BAND)];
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
