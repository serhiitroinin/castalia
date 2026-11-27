import { defineIcon, line, part, path, polyline, transformPath, type Ctx, type Element } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The warehouse (UI units, centrelines): a wide shed, walls x `l`/`r` from the floor `b` up to the eaves `e`, under
 * a shallow barrel roof (one circular arc of radius `R`; the round roof is what sets it apart from home's gable and
 * store's awning). The roller door (x `dl`–`dr`, top `dt`) stands on the floor, its slats horizontal lines two
 * strokes and a little apart, as many as fit (two at 24 and 20, one at 16).
 */
export const WAREHOUSE = { l: 2.75, r: 21.25, e: 9.5, b: 19.75, R: 12, dl: 7.25, dr: 16.75, dt: 10.25 } as const;

/**
 * Warehouse: a wide shed under a barrel roof, a roller door with horizontal slats filling most of its front. No
 * solid.
 */
export default defineIcon({
  id: 'warehouse',
  tier: 'rich',
  tags: ['storage', 'depot', 'storehouse', 'distribution', 'logistics', 'stockroom'],
  category: 'commerce',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { l, r, e, b, R, dl, dr, dt } = WAREHOUSE;
    // Shed: floor-left corner, up the wall, over the roof, down the other wall, and the floor back (one outline).
    const d = `M${l} ${b - 1.5}V${e}A${R} ${R} 0 0 1 ${r} ${e}V${b - 1.5}`;
    const shed: Element[] = [
      path(transformPath(d, { scale: s(1) })),
      polyline([p(l, b - 1.5), [...p(l, b), s(1.5)], [...p(r, b), s(1.5)], p(r, b - 1.5)]),
    ];
    const door = polyline([p(dl, b), [...p(dl, dt), s(1.2)], [...p(dr, dt), s(1.2)], p(dr, b)]);
    // Slats: evenly spaced between the door's top and the floor, each at least two strokes apart.
    const n = Math.max(1, Math.floor((b - dt) / (2 * k + 0.1)) - 1);
    const gap = (b - dt) / (n + 1);
    const slats = Array.from({ length: n }, (_, i) => line(p(dl, dt + gap * (i + 1)), p(dr, dt + gap * (i + 1))));
    return {
      shed: part(shed, { origin: p(12, b) }),
      door: part([door, ...slats], { origin: p(12, b) }),
    };
  },
});
