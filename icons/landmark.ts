import { defineIcon, line, part, polygon } from '@castalia/dsl';
import { strokeK } from './coin.ts';

/**
 * The classical bank (UI units, centrelines): a pediment over the full keyline width, 2.75 to 21.25, its eaves at
 * 8.5 and its apex at 2.75 (soft: joint reach 1.2 at the eaves, 2 at the apex); four columns 4.5 apart (a 16px
 * stroke of air) standing on the floor under it; the base along the floor at 21. From 24 the columns stand on a
 * step at 18, 4 to 20, a stroke of air above the base.
 */
const ROOF = { l: 2.75, r: 21.25, eaves: 8.5, apex: 2.75 } as const;
const COLUMNS = [5.25, 9.75, 14.25, 18.75] as const;
const BASE = 21;
const STEP = 18;

/** Landmark: a bank's portico (pediment, columns, base). Solid: the pediment fills; columns and base stay lines. */
export default defineIcon({
  id: 'landmark',
  tier: 'rich',
  tags: ['bank', 'institution', 'government', 'museum', 'courthouse', 'building'],
  category: 'finance',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    const step = strokeK(ctx) < 1.6;
    const foot = step ? STEP : BASE;
    return {
      roof: part([
        polygon(
          [
            [...p(ROOF.l, ROOF.eaves), s(1.2)],
            [...p(12, ROOF.apex), s(2)],
            [...p(ROOF.r, ROOF.eaves), s(1.2)],
          ],
          { fill: true },
        ),
      ]),
      columns: part(COLUMNS.map((x) => line(p(x, ROOF.eaves), p(x, foot)))),
      base: part([line(p(ROOF.l, BASE), p(ROOF.r, BASE)), ...(step ? [line(p(4, STEP), p(20, STEP))] : [])]),
    };
  },
});
