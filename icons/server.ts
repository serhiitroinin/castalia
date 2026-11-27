import { defineIcon, dot, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/** True at 16px (stroke 2.25 in 24-unit space). */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * The rack (UI units, centrelines): two landscape units across the tv keyline width (2.75–21.25), stacked in
 * the full live height (2.75–21.25). At 20 and up they are separate squircles (reach 3.5, clamped to the
 * unit), 7.375 tall with a 3.75 gap. At 16 a gap of two strokes would leave no room for the lights, so the
 * units fuse into one squircle body (reach 4.5) split by a divider at mid height.
 * Each unit carries a status light on the left (`light` x, 7.25 at 16 to keep a stroke clear of the wall)
 * and, from 20, a short drive slot on the right.
 */
export const SERVER = { l: 2.75, r: 21.25, t: 2.75, b: 21.25, unit: 7.375, light: 6.5, slot: [13, 17.5] } as const;

/** Vertical centre of unit `i` (0 top, 1 bottom) at this size. */
export function unitY(ctx: Ctx, i: 0 | 1): number {
  const { t, b, unit } = SERVER;
  if (is16(ctx)) return i === 0 ? (t + 12) / 2 : (12 + b) / 2;
  return i === 0 ? t + unit / 2 : b - unit / 2;
}

/** The housing: two units at 20 and up, one body and its divider at 16 (`fill` in solid). */
export function serverHousing(ctx: Ctx, options: { fill?: boolean } = {}): Element[] {
  const { p, s, solid } = ctx;
  const { l, r, t, b, unit } = SERVER;
  if (is16(ctx)) {
    return [
      roundedRect(...p(l, t), s(r - l), s(b - t), s(4.5), options),
      line(p(l, 12), p(r, 12), solid ? { knock: true } : {}),
    ];
  }
  return [
    roundedRect(...p(l, t), s(r - l), s(unit), s(3.5), options),
    roundedRect(...p(l, b - unit), s(r - l), s(unit), s(3.5), options),
  ];
}

/** Status lights, one per unit (knocked out in solid). `units` picks which units get one. */
export function serverLights(ctx: Ctx, units: readonly (0 | 1)[] = [0, 1]): Element[] {
  const x = is16(ctx) ? 7.25 : SERVER.light;
  return units.map((i) => dot(ctx.p(x, unitY(ctx, i)), undefined, ctx.solid ? { knock: true } : {}));
}

/** Drive slots, from 20 (knocked out in solid). `units` picks which units get one. */
export function serverSlots(ctx: Ctx, units: readonly (0 | 1)[] = [0, 1]): Element[] {
  const [a, b] = SERVER.slot;
  return units.map((i) =>
    line(ctx.p(a, unitY(ctx, i)), ctx.p(b, unitY(ctx, i)), { min: 20, ...(ctx.solid ? { knock: true } : {}) }),
  );
}

/**
 * Server: two stacked rack units, each with a status light and (from 20) a drive slot. The anchor for
 * server-off and server-settings. Solid: the units fill, lights and slots cut out. Motion: the lights pulse.
 */
export default defineIcon({
  id: 'server',
  tier: 'rich',
  tags: ['rack', 'hosting', 'backend', 'datacenter', 'storage', 'dns'],
  category: 'devices',
  solid: true,
  parts: (ctx) => ({
    housing: part(serverHousing(ctx, { fill: true })),
    slots: part(serverSlots(ctx)),
    lights: part(serverLights(ctx)),
  }),
  motion: { recipes: [pulse(['lights'])] },
});
