import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { arrowBetween, OVERRUN, WING } from './arrow-up.ts';
import { softPolyline } from './chart-trend.ts';

type Pt = readonly [number, number];

/**
 * The trending family's zig-zag (UI units): a short 45° rise, a short dip, then a long 45° climb to the tip. The
 * two climbs sit 4.95 apart, clear of the 4.5 a 16px stroke needs.
 */
export const ZIG: readonly Pt[] = [
  [2.5, 18],
  [7.5, 13],
  [11, 16.5],
  [20.5, 7],
];
/**
 * A soft zig-zag ending in an arrowhead: chart-trend's reach-2 polyline, stopped short of the tip as arrow-right's
 * shaft is, plus arrow-right's open head on the last segment.
 */
export function zigArrow(ctx: Ctx, pts: readonly Pt[], wing = WING) {
  const tip = pts[pts.length - 1]!;
  const prev = pts[pts.length - 2]!;
  const len = Math.hypot(tip[0] - prev[0], tip[1] - prev[1]);
  const k = (len - OVERRUN) / len;
  const end: Pt = [prev[0] + (tip[0] - prev[0]) * k, prev[1] + (tip[1] - prev[1]) * k];
  return [softPolyline(ctx, [...pts.slice(0, -1), end]), arrowBetween(ctx, prev, tip, wing)[1]!];
}

/** Trending up: a zig-zag climbing to an arrowhead. A direction mark: no solid. */
export default defineIcon({
  id: 'trending-up',
  tier: 'standard',
  tags: ['trend', 'growth', 'increase', 'rising', 'gain', 'stocks'],
  category: 'data-charts',
  parts: (ctx) => ({ trend: part(zigArrow(ctx, ZIG)) }),
  motion: { recipes: [drawOn(['trend'])] },
});
