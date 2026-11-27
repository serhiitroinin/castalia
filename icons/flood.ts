import { defineIcon, elementGeometry, geometry as G, part, path, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { strokeK } from './cloud.ts';
import { houseOutline } from './home.ts';
import { waveStack } from './waves.ts';

/**
 * Flood: home's house (no door, at 0.65; 0.8 at 16) standing in water: two rows of waves-horizontal's ripples (one at 16), the
 * upper one across the walls' foot, which are cut back a stroke clear of it so the house sinks into the water; slivers left
 * below the wave are dropped. No solid.
 */
export default defineIcon({
  id: 'flood',
  tier: 'standard',
  tags: ['water', 'flooding', 'disaster', 'insurance', 'storm', 'rising water'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const k = strokeK(ctx);
    const is16 = k > 2;
    const amp = is16 ? 1 : 1.25;
    const step = is16 ? 6 : 5.5;
    const y2 = 22 - k / 2 - amp;
    // 16 keeps one row of water: under a second row the walls would be cut away entirely.
    const y1 = is16 ? 18 : y2 - step;
    const upper = waveStack(ctx, { ys: [y1], amp, periods: 2 });
    const water = is16 ? [upper] : [upper, waveStack(ctx, { ys: [y2], amp, periods: 2 })];
    const f = is16 ? 0.8 : 0.65;
    const hy = is16 ? 10.75 : y1 - 5.5;
    const house = houseOutline(ctx, { door: false, c: [12, hy], f });
    const kept = clearOf(ctx, [house], [upper], stroke).flatMap((el): Element[] => {
      const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 3 * stroke);
      return sps.length ? [path(G.subpathsToD(sps))] : [];
    });
    return {
      house: part(kept, { origin: p(12, hy) }),
      water: part(water, { origin: p(12, y2) }),
    };
  },
});
