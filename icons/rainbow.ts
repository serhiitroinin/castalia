import { arc, defineIcon, part } from '@castalia/dsl';
import { strokeK } from './cloud.ts';

/**
 * Rainbow: concentric bands rising from one horizon, the outer one spanning the live area. The arcs stop short
 * of a half circle (195°–345°), so the feet lean in like a bow seen low, not a set of half rings. 24 and 20 draw
 * three bands, 16 two (three would close the gaps under a stroke). No solid.
 */
export default defineIcon({
  id: 'rainbow',
  tier: 'standard',
  tags: ['weather', 'colors', 'spectrum', 'pride', 'arc', 'sky'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const R = 9.25;
    const step = k > 2 ? 4.75 : 3.5;
    const n = k > 2 ? 2 : 3;
    const c = p(12, 17.5);
    const bands = Array.from({ length: n }, (_, i) => arc(c, s(R - i * step), 195, 345));
    return { bow: part(bands, { origin: c }) };
  },
});
