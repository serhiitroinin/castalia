import { defineIcon, line, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { n, strokeK } from './cloud.ts';

/** The thermometer (UI units): tube half-width (two strokes of room inside at 24) and bulb radius. */
export const TUBE = { hw: 3, R: 4.25 } as const;

/**
 * The thermometer's geometry on the axis `x` (UI units): a round-topped tube whose top ink touches the live
 * area, standing in a bulb whose bottom ink sits on the floor.
 */
export function thermoGeom(ctx: Ctx, x = 12) {
  const k = strokeK(ctx);
  const { hw, R } = TUBE;
  const top = 2 + k / 2 + hw; // centre of the round top
  const cy = 22 - k / 2 - R; // bulb centre
  const yj = cy - Math.sqrt(R * R - hw * hw); // where the tube walls meet the bulb
  return { x, hw, R, top, cy, yj };
}

/** The thermometer outline as one closed path (`fill` for the solid). */
export function thermoShape(ctx: Ctx, x = 12, options: { fill?: boolean } = {}): Element {
  const { hw, R, top, yj } = thermoGeom(ctx, x);
  const d =
    `M${n(x - hw)} ${n(top)}L${n(x - hw)} ${n(yj)}` +
    `A${n(R)} ${n(R)} 0 1 0 ${n(x + hw)} ${n(yj)}` +
    `L${n(x + hw)} ${n(top)}A${n(hw)} ${n(hw)} 0 0 0 ${n(x - hw)} ${n(top)}Z`;
  return path(transformPath(d, { scale: ctx.s(1) }), options);
}

/**
 * The mercury: a line up the axis from the bulb's centre to the tube's middle. From 24 only (below that the tube
 * is too narrow for a stroke of room each side); in the solid it cuts out.
 */
export function mercury(ctx: Ctx, x = 12): Element {
  const { top, cy } = thermoGeom(ctx, x);
  const { p, solid } = ctx;
  return line(p(x, cy), p(x, top + 5), solid ? { knock: true, min: 24 } : { min: 24 });
}

/**
 * Thermometer: a round-topped tube standing in a round bulb, full height, with the mercury rising from the bulb.
 * The anchor for thermometer-*. Solid: the shape fills, the mercury cut out.
 */
export default defineIcon({
  id: 'thermometer',
  tier: 'standard',
  tags: ['temperature', 'heat', 'weather', 'degrees', 'fever', 'climate'],
  category: 'weather',
  solid: true,
  parts: (ctx) => ({
    thermometer: part([thermoShape(ctx, 12, { fill: true }), mercury(ctx)], { origin: ctx.p(12, 12) }),
  }),
});
