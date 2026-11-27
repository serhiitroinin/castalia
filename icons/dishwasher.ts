import { defineIcon, dot, line, part, polyline, type Ctx, type Element } from '@castalia/dsl';
import { strokeK } from './home.ts';
import { APPLIANCE, cabinet } from './washing-machine.ts';

/**
 * A dish rack (UI units): a comb whose floor runs from `l` to `r` at `y`, with `n` tines `h` tall (the outer two are
 * its sides), spaced evenly.
 */
function rack({ p, s }: Ctx, l: number, r: number, y: number, h: number, n: number): Element[] {
  const xs = Array.from({ length: n }, (_, i) => l + ((r - l) * i) / (n - 1));
  return [
    polyline([
      [...p(l, y - h), 0],
      [...p(l, y), s(1.2)],
      [...p(r, y), s(1.2)],
      [...p(r, y - h), 0],
    ]),
    ...xs.slice(1, -1).map((x) => line(p(x, y), p(x, y - h))),
  ];
}

/**
 * Dishwasher: washing-machine's cabinet with a control strip across the top (a line 4.5 down, one button dot in
 * it) and a dish rack inside the door: a comb of three tines from 20px and an open tray at 16, so the tines
 * keep a stroke of air. The rack and the strip set it apart from the washing machine's porthole. No solid.
 */
export default defineIcon({
  id: 'dishwasher',
  tier: 'standard',
  tags: ['dishes', 'kitchen', 'appliance', 'clean', 'plates', 'rinse'],
  category: 'home',
  parts: (ctx) => {
    const { p } = ctx;
    const { l, r, t } = APPLIANCE;
    const strip = t + 4.5;
    const k = strokeK(ctx);
    // Tines and sides keep two strokes (plus a snap's margin) between them and from the walls.
    const g = Math.max(3, 2 * k + 0.3);
    const n = k > 2 ? 2 : 3;
    const racks = rack(ctx, l + g, r - g, 16.75, 4, n);
    return {
      cabinet: part([cabinet(ctx), line(p(l, strip), p(r, strip))]),
      button: part([dot(p(16, (t + strip) / 2), undefined, { min: 20 })]),
      racks: part(racks),
    };
  },
});
