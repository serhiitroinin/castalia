import { defineIcon, part, path, type Ctx, type Element } from '@castalia/dsl';
import { ellipseArc, ellipseD, hwUi, SQUASH } from './cube.ts';

/**
 * The solids' round body (UI units, ink): 17.5 wide, standing 19.5 tall from the top rim to the base. Shared by
 * cylinder and cone so the two read as one family; the rims are ellipses at the shared squash (ry = rx / 2).
 */
export const ROUND = { half: 8.75, top: 2.25, bottom: 21.75 } as const;

/** Base ellipse radii (centreline, UI units) at this stroke. */
export function roundRadii(ctx: Pick<Ctx, 'hw' | 's'>): { rx: number; ry: number } {
  const rx = ROUND.half - hwUi(ctx);
  return { rx, ry: rx * SQUASH };
}

/**
 * The cylinder: the top rim whole (the top face is in view), the two sides and the front half of the base in one
 * stroke; the base's back half is hidden and omitted, as on every solid. Unlike file-database's can, no bands.
 */
export function cylinderElements(ctx: Ctx): Element[] {
  const hw = hwUi(ctx);
  const { rx, ry } = roundRadii(ctx);
  const top = ROUND.top + hw + ry;
  const bot = ROUND.bottom - hw - ry;
  const [lx, ly] = ctx.p(12 - rx, top);
  const [rX, rY] = ctx.p(12 + rx, top);
  return [
    path(ellipseD(ctx, 12, top, rx, ry)),
    path(`M${lx} ${ly}L${ctx.p(12 - rx, bot).join(' ')}${ellipseArc(ctx, 12, bot, rx, ry, 180, 0, false)}L${rX} ${rY}`),
  ];
}

/** Cylinder: a can-shaped solid, top rim whole, base's back edge hidden. No solid. */
export default defineIcon({
  id: 'cylinder',
  tier: 'standard',
  tags: ['3d', 'shape', 'geometry', 'tube', 'can', 'solid'],
  category: 'shapes',
  parts: (ctx) => ({ cylinder: part(cylinderElements(ctx)) }),
});
