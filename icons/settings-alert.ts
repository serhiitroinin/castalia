import { circle, defineIcon, part, polarPoints, smoothClosed, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { exclamation } from './circle-alert.ts';

/** gear.ts's six soft teeth (it exports none; copied): r(θ) = base + depth·tanh(k·cos 6θ) / tanh k. */
const teeth =
  (base: number, depth: number, k: number) =>
  (theta: number): number =>
    base + (depth * Math.tanh(k * Math.cos(6 * (theta - Math.PI / 2)))) / Math.tanh(k);

/** gear.ts's wheel and axle hole per size (copied): the compact 16px wheel with hub 2.25, else hub 3. */
const wheelFor = (k: number) => (k > 2 ? { r: teeth(7.9, 1.1, 1.6), hub: 2.25 } : { r: teeth(8.1, 1.45, 2.2), hub: 3 });

/** True at 16px (stroke 2.25 in 24-unit space). */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/** gear.ts's outline drawing: toothed wheel and axle ring on (12, 12). */
export function gearWheel(ctx: Ctx): Element[] {
  const { p, s, stroke } = ctx;
  const { r, hub } = wheelFor(stroke / s(1));
  return [smoothClosed(polarPoints(p(12, 12), (t) => s(r(t)), 96)), circle(p(12, 12), s(hub))];
}

/**
 * The gear cut back around a corner glyph (`clearOf`, gap the badge gap or a stroke where wider), as bell-plus
 * cuts the bell. `origin` is the glyph's centre. Outline only.
 */
export function badgedGear(ctx: Ctx, glyph: readonly Element[], origin: Vec) {
  const { grid, stroke, p } = ctx;
  return {
    wheel: part(clearOf(ctx, gearWheel(ctx), glyph, Math.max(grid.badge.gap, stroke)), { origin: p(12, 12) }),
    badge: part([...glyph], { origin: p(...origin) }),
  };
}

/** Exclamation centre (UI units), mail-alert's: upright in the corner; at 16 half a unit lower. */
const alertC = (ctx: Ctx): Vec => (is16(ctx) ? [19.75, 18.25] : [19.5, 17.75]);

/** circle-alert's exclamation cut to badge height on `alertC`, as mail-alert (it exports none; copied). */
function cornerAlert(ctx: Ctx): Element[] {
  const [cx, cy] = alertC(ctx);
  const at = { ...ctx, p: (x: number, y: number) => ctx.p(x - 12 + cx, y - 12 + cy) } as Ctx;
  return is16(ctx) ? exclamation(at, 2.25, 3) : exclamation(at, 3.5, 3);
}

/**
 * Settings-alert: gear.ts's wheel with mail-alert's corner exclamation standing bottom right, the wheel cut back
 * around it with the badge gap (the lower-right tooth goes). No solid.
 */
export default defineIcon({
  id: 'settings-alert',
  tier: 'standard',
  tags: ['gear', 'cog', 'settings error', 'configuration', 'warning', 'exclamation'],
  category: 'system',
  parts: (ctx) => badgedGear(ctx, cornerAlert(ctx), alertC(ctx)),
});
