import { defineIcon, dot, line, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { strokeK } from './clock.ts';

/**
 * Detector geometry (UI units): the ceiling along the live area's top edge, the puck hanging from it, x 4.5–19.5,
 * short sides rounding into a shallow dome that bottoms out at y 8.25.
 */
export const SMOKE = { ceiling: 2.75, ceilL: 2.75, ceilR: 21.25, l: 4.5, r: 19.5, bottom: 8.25, side: 1.5, foot: 21.25, gap: 2.5 } as const;

/** The puck: short straight sides off the ceiling line rounding into a shallow domed underside. */
function puck(ctx: Ctx): Element {
  const { ceiling, l, r, bottom, side } = SMOKE;
  const c = (l + r) / 2;
  const d = `M${l} ${ceiling}V${ceiling + side}C${l} ${bottom - 1} ${c - 4} ${bottom} ${c} ${bottom}C${c + 4} ${bottom} ${r} ${bottom - 1} ${r} ${ceiling + side}V${ceiling}`;
  return path(transformPath(d, { scale: ctx.s(1) }));
}

/**
 * One wisp of smoke rising from the foot of the live area toward the puck: a wave that sways out and back,
 * its top a stroke of ink below the underside. `x0` is where it starts, `x1` where it ends, so the outer
 * wisps lean in and the smoke gathers under the detector. `sway` is the wave's swing.
 */
function wisp(ctx: Ctx, x0: number, x1: number, y0: number, sway: number, drop = 0): Element {
  const k = strokeK(ctx);
  const top = SMOKE.bottom + k + SMOKE.gap + drop;
  const L = y0 - top;
  const mx = (x0 + x1) / 2;
  const h = L / 4;
  const d = `M${x0} ${y0}C${x0 + sway} ${y0 - h} ${mx + sway} ${y0 - h} ${mx} ${y0 - 2 * h}S${x1 - sway} ${top} ${x1} ${top}`;
  return path(transformPath(d, { scale: ctx.s(1) }));
}

/**
 * Alarm-smoke (smoke detector): a flat round detector mounted on the ceiling line, an LED dot on its face
 * (from 20), and three wisps of smoke rising toward it from below. The wisps start at different heights and
 * lean in toward the detector, so they read as smoke drawn up to it, not as even heat waves. No solid.
 */
export default defineIcon({
  id: 'alarm-smoke',
  tier: 'rich',
  tags: ['smoke', 'detector', 'fire', 'alarm', 'safety', 'sensor'],
  category: 'time',
  parts: (ctx) => {
    const { p } = ctx;
    const { ceiling, ceilL, ceilR, foot } = SMOKE;
    return {
      detector: part(
        [line(p(ceilL, ceiling), p(ceilR, ceiling)), puck(ctx), dot(p(15, 5.75), undefined, { min: 20 })],
        { origin: p(12, 6) },
      ),
      smoke: part([wisp(ctx, 12, 12, foot, 1.25), wisp(ctx, 6.5, 7.5, foot - 2, -1.25, 0.5), wisp(ctx, 17.5, 16.5, foot - 2, 1.25, 0.5)]),
    };
  },
});
