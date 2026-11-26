import { defineIcon, part, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { magnifier } from './book-search.ts';
import { clearOf } from './camera.ts';

/** Bézier circle constant. */
const K = 0.5523;

/**
 * The can (UI units, centrelines): file-database's cylinder drawn large, 14 wide, rims 2.5 deep, 13 from rim
 * to base, centred up and left of the icon centre so the magnifier has the bottom-right corner.
 */
export const SQL = { c: [10.5, 11.5] as Vec, rx: 7, ry: 2.5, h: 13 } as const;

/** Magnifier centre (UI units): book-search's badge lens, pulled a little in toward the can. */
export const SQL_LENS_C: Vec = [16.5, 16.5];

/**
 * The cylinder: the top rim as a closed ellipse, the sides and the base's front arc in one stroke, and a
 * middle band (the database's records) at every size, which keeps it from reading as a cup at 16.
 */
function can({ p }: Ctx): Element[] {
  const { c, rx, ry, h } = SQL;
  const [x, cy] = c;
  const top = cy - h / 2;
  const bot = cy + h / 2;
  const P = (u: number, v: number) => p(u, v).join(' ');
  const front = (y: number) =>
    `C${P(x - rx, y + K * ry)} ${P(x - K * rx, y + ry)} ${P(x, y + ry)}C${P(x + K * rx, y + ry)} ${P(x + rx, y + K * ry)} ${P(x + rx, y)}`;
  const back = `C${P(x + rx, top - K * ry)} ${P(x + K * rx, top - ry)} ${P(x, top - ry)}C${P(x - K * rx, top - ry)} ${P(x - rx, top - K * ry)} ${P(x - rx, top)}`;
  return [
    path(`M${P(x - rx, top)}${front(top)}${back}Z`),
    path(`M${P(x - rx, top)}L${P(x - rx, bot)}${front(bot)}L${P(x + rx, top)}`),
    path(`M${P(x - rx, cy)}${front(cy)}`),
  ];
}

/**
 * Sql: a database cylinder with book-search's magnifier bottom right, the can cut back around it by the
 * badge gap (a stroke at 16): a query run against the store. Chosen over a file page with a small cylinder
 * badge, whose can closes to a blob at 16. No letters. No solid.
 */
export default defineIcon({
  id: 'sql',
  tier: 'standard',
  tags: ['database', 'query', 'data', 'backend', 'records', 'lookup'],
  category: 'files',
  parts: (ctx) => {
    const lens = magnifier(ctx, SQL_LENS_C, SQL_LENS_C[0] + 4);
    const gap = Math.max(ctx.grid.badge.gap, ctx.stroke);
    return {
      can: part(clearOf(ctx, can(ctx), lens, gap), { origin: ctx.p(...SQL.c) }),
      lens: part(lens, { origin: ctx.p(...SQL_LENS_C) }),
    };
  },
});
