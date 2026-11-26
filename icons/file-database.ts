import { defineIcon, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { is16, markedFile, placeOnSheet } from './file-check.ts';

/** Full-size cylinder (UI units): 12 wide, 12 tall between the rim centres, rims 2.25 deep. */
const CYL = { rx: 6, h: 12, ry: 2.25 } as const;
/** Bézier circle constant. */
const K = 0.5523;

/**
 * A database cylinder centred on `c` at scale `f` (or explicit `dims`): the top rim (a closed ellipse),
 * the sides and the bottom's front arc in one stroke, and, from 20px, a middle band.
 */
function cylinder(ctx: Ctx, c: Vec, f: number, dims = { rx: CYL.rx * f, ry: CYL.ry * f, h: CYL.h * f }): Element[] {
  const { p } = ctx;
  const { rx, ry, h } = dims;
  const [x, cy] = c;
  const top = cy - h / 2;
  const bot = cy + h / 2;
  const P = (u: number, v: number) => p(u, v).join(' ');
  const front = (y: number) =>
    `C${P(x - rx, y + K * ry)} ${P(x - K * rx, y + ry)} ${P(x, y + ry)}C${P(x + K * rx, y + ry)} ${P(x + rx, y + K * ry)} ${P(x + rx, y)}`;
  const back = `C${P(x + rx, top - K * ry)} ${P(x + K * rx, top - ry)} ${P(x, top - ry)}C${P(x - K * rx, top - ry)} ${P(x - rx, top - K * ry)} ${P(x - rx, top)}`;
  const mid = (top + bot) / 2;
  return [
    path(`M${P(x - rx, top)}${front(top)}${back}Z`),
    path(`M${P(x - rx, top)}L${P(x - rx, bot)}${front(bot)}L${P(x + rx, top)}`),
    path(`M${P(x - rx, mid)}${front(mid)}`, { min: 20 }),
  ];
}

/**
 * 16px: the room under the fold is about 7 × 4, so the can is drawn squat by hand (rx 3.25, rim 0.9 deep,
 * 3.25 from rim to base): the rim closes to a flat oval, the base arc stays a stroke clear of it.
 */
const CYL16 = { c: [12, 15.4] as Vec, rx: 3.25, ry: 0.9, h: 3.25 } as const;

/**
 * File-database: the sheet with a database cylinder (rim, sides, a middle band from 20) under the fold,
 * as large as the room allows; at 16 a squat can drawn to the room. No solid.
 */
export default defineIcon({
  id: 'file-database',
  tier: 'standard',
  tags: ['document', 'database', 'storage', 'data', 'sql', 'records'],
  category: 'files',
  parts: (ctx) => {
    if (is16(ctx)) return markedFile(ctx, cylinder(ctx, CYL16.c, 1, CYL16), CYL16.c);
    const { c, f } = placeOnSheet(ctx, (q, g) => cylinder(ctx, q, g), { hi: 0.75, lo: 0.3, enough: 0.6, top: 9, left: 10 });
    return markedFile(ctx, cylinder(ctx, c, f), c);
  },
});
