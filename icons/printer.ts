import { defineIcon, line, part, polygon, polyline, roundedRect, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * The printer (UI units, centrelines): a landscape squircle body across the tv keyline width (2.75–21.25),
 * y 7.75–16.75, reach 3.5; the paper in the tray standing on its lid (x 7.25–16.75, up to 2.75, soft top
 * corners, reach 2); and the printed sheet, as wide, hanging from an output slot at y 12.25 down to the
 * floor of the live area. The body's floor breaks where the sheet passes. The lid, slot, body floor and sheet
 * foot sit 4.5 apart (two strokes at 16) and the sheet's sides as far in from the walls, so nothing
 * closes up at 16.
 */
export const PRINTER = { l: 2.75, r: 21.25, t: 7.75, b: 16.75, reach: 3.5, sheetL: 7.25, sheetR: 16.75, top: 2.75, slot: 12.25, end: 21.25 } as const;

/**
 * Printer: body, tray paper and printed sheet. Solid: the body fills with the slot cut out; the paper and
 * the sheet below stay lines. Motion: the sheet feeds out on hover.
 */
export default defineIcon({
  id: 'printer',
  tier: 'rich',
  tags: ['print', 'document', 'paper', 'office', 'output', 'hardcopy'],
  category: 'devices',
  solid: true,
  parts: (ctx: Ctx) => {
    const { p, s, solid } = ctx;
    const { l, r, t, b, reach, sheetL, sheetR, top, slot, end } = PRINTER;
    const R = s(reach);
    const body = solid
      ? [roundedRect(...p(l, t), s(r - l), s(b - t), R, { fill: true }), line(p(sheetL, slot), p(sheetR, slot), { knock: true })]
      : [polyline([p(sheetL, b), [...p(l, b), R], [...p(l, t), R], [...p(r, t), R], [...p(r, b), R], p(sheetR, b)])];
    return {
      paper: part([polyline([p(sheetL, t), [...p(sheetL, top), s(2)], [...p(sheetR, top), s(2)], p(sheetR, t)])]),
      body: part(body),
      sheet: part(
        solid
          ? [polyline([p(sheetL, b), [...p(sheetL, end), s(2)], [...p(sheetR, end), s(2)], p(sheetR, b)])]
          : [polygon([p(sheetL, slot), p(sheetR, slot), [...p(sheetR, end), s(2)], [...p(sheetL, end), s(2)]])],
      ),
    };
  },
  motion: { recipes: [nudge('sheet', [0, 1])] },
});
