import { defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';
import { TRUCK, truckElements, truckLeft, type TruckPlace } from './truck.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/** The lorry at 0.7 (0.65 at 16), pushed right against the live area so the speed lines have the left third. */
const place = (k: number): TruckPlace => {
  const f = k > 2 ? 0.65 : 0.7;
  return { c: [TRUCK.r - (TRUCK.r - 12) * f, 12], f };
};

/**
 * The speed lines (UI units): horizontal strokes trailing the box, each ending two strokes short of it, two strokes
 * and a half unit apart, about the box's middle; the middle one starts furthest back. 16: two lines.
 */
function speedLines(ctx: Ctx): Element[] {
  const { p } = ctx;
  const k = strokeK(ctx);
  const at = place(k);
  const end = truckLeft(at) - 2 * k;
  const mid = at.c[1] + ((TRUCK.t + TRUCK.b) / 2 - 12) * at.f;
  const gap = 2 * k + 0.5;
  const rows: [number, number][] =
    k > 2 ? [[mid - gap / 2, 2], [mid + gap / 2, 2]] : [[mid - gap, 3], [mid, 2], [mid + gap, 3]];
  return rows.map(([y, x0]) => line(p(x0, y), p(end, y)));
}

/**
 * Truck-moving: truck's lorry, drawn smaller and pushed right, with speed lines trailing behind it. At 16 the small
 * lorry's cab backs onto its box (no room for the gap). No solid.
 */
export default defineIcon({
  id: 'truck-moving',
  tier: 'rich',
  tags: ['moving', 'delivery', 'shipping', 'fast delivery', 'removals', 'in transit'],
  category: 'commerce',
  parts: (ctx) => {
    const at = place(strokeK(ctx));
    const { body, wheels } = truckElements(ctx, at);
    return {
      truck: part([...body, ...wheels], { origin: ctx.p(...at.c) }),
      lines: part(speedLines(ctx)),
    };
  },
});
