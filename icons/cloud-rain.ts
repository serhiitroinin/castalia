import { defineIcon } from '@castalia/dsl';
import type { Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { fallingFrom, strokeK, type Mark, type P } from './cloud.ts';

/**
 * The weather rhythm every cloud-* precipitation icon shares (UI units): three columns under the high cloud's
 * lobes, falling to the live area's floor; the middle column hangs `STAGGER` lower than the outer two.
 */
export const COLS = [7.5, 12, 16.5] as const;
export const STAGGER = 2;
/** The fall band's floor: the live area's bottom less half a stroke, so round caps and dots sit on it. */
export const fallFloor = (ctx: Ctx): number => 22 - strokeK(ctx) / 2;
/** Where column `i` ends: the floor, the outer columns `STAGGER` higher. */
export const colFloor = (ctx: Ctx, i: number): number => fallFloor(ctx) - (i === 1 ? 0 : STAGGER);
/** A vertical mark in column `x` from `y0` down to `y1`. */
export const drop = (x: number, y0: number, y1: number): Mark => ({ a: [x, y0] as P, b: [x, y1] as P });

/**
 * Cloud-rain: the open cloud high, three rain strokes falling out of its belly on the weather rhythm (the middle
 * one lower). The cloud's ends stop a stroke clear of the rain. Motion: the rain slips down on hover.
 */
export default defineIcon({
  id: 'cloud-rain',
  tier: 'standard',
  tags: ['weather', 'rain', 'rainy', 'shower', 'wet', 'forecast'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const L = strokeK(ctx) > 2 ? 3.75 : 4.5;
    return fallingFrom(
      ctx,
      COLS.map((x, i) => drop(x, colFloor(ctx, i) - L, colFloor(ctx, i))),
    );
  },
  motion: { recipes: [nudge('fall', [0, 1])] },
});
