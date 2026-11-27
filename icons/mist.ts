import { defineIcon, part, path, type Ctx, type Element } from '@castalia/dsl';
import { strokeK } from './cloud.ts';

/**
 * The fog rhythm (UI units), cloud-fog's: level bands `fogStep` apart (3.5, or two strokes where that is more),
 * the lowest on the fall floor (22 less half a stroke).
 */
export const fogStep = (ctx: Ctx): number => Math.max(3.5, 2 * strokeK(ctx));
export const fogFloor = (ctx: Ctx): number => 22 - strokeK(ctx) / 2;

/** Level bands `[x0, x1, y]` (UI units) as one path (one element, inside the detail budget). */
export function bands(ctx: Ctx, runs: readonly (readonly [number, number, number])[]): Element {
  return path(runs.map(([x0, x1, y]) => `M${ctx.p(x0, y).join(' ')}L${ctx.p(x1, y).join(' ')}`).join(''));
}

/**
 * Mist: four level bands on the fog rhythm, centred on the canvas, each broken once so it reads as drifting
 * vapour rather than a list: rows drift left and right and the breaks fall at different places. Each break keeps a
 * stroke of ink and a half unit open. No solid.
 */
export default defineIcon({
  id: 'mist',
  tier: 'standard',
  tags: ['fog', 'haze', 'foggy', 'weather', 'visibility', 'smog'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const k = strokeK(ctx);
    const step = fogStep(ctx);
    const gap = 2 * k + 0.5;
    // Each row [start, break, end]: a run to the break, the gap, a run on to the end. Rows drift left and right
    // (cloud-fog's 4.5–19.5 bands and their offsets), the breaks scattered so no column lines up.
    const rows: [number, number, number][] = [
      [4.5, 12, 19.5],
      [2.75, 6, 17],
      [7, 14, 21.25],
      [4.5, 8, 19.5],
    ];
    const runs = rows.flatMap(([x0, xb, x1], i): [number, number, number][] => {
      const y = 12 + (i - 1.5) * step;
      return [[x0, xb, y], [xb + gap, x1, y]];
    });
    return { mist: part([bands(ctx, runs)], { origin: ctx.p(12, 12) }) };
  },
});
