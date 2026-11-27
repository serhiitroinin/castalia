import { arc, defineIcon, line, part, roundedRect, type Ctx, type ElementOptions } from '@castalia/dsl';

/** True at 16px (stroke 2.25 in 24-unit space). */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * The monitor (UI units, centrelines): tv's landscape squircle screen (2.75–21.25 wide, reach 4.5) raised to
 * the top of the live area, 3.25–16, on a centred neck that drops to a 9-wide foot on the live area's floor.
 * At 16 the floor and the screen's bottom rise a quarter so the foot's ink stays inside the live area.
 */
export const MONITOR = { l: 2.75, r: 21.25, t: 3.25, b: 16, reach: 4.5, foot: { half: 4.5, y: 21 } } as const;

/** Per-size geometry: the screen's bottom and the foot's line, a quarter higher at 16. */
export function monitorGeom(ctx: Ctx) {
  const lift = is16(ctx) ? 0.25 : 0;
  return { ...MONITOR, b: MONITOR.b - lift, footY: MONITOR.foot.y - lift };
}

/** The screen outline (`fill` in solid). */
export function monitorScreen(ctx: Ctx, options: ElementOptions = {}) {
  const { p, s } = ctx;
  const { l, r, t, b, reach } = monitorGeom(ctx);
  return roundedRect(...p(l, t), s(r - l), s(b - t), s(reach), options);
}

/** The stand: a neck from the screen's floor to the foot, and the foot. */
export function monitorStand(ctx: Ctx) {
  const { p } = ctx;
  const { b, footY, foot } = monitorGeom(ctx);
  return [line(p(12, b), p(12, footY)), line(p(12 - foot.half, footY), p(12 + foot.half, footY))];
}

/** The house highlight in the screen's upper left (from 24), as tv's, moved up with the screen. */
export function monitorHighlight({ p, s }: Ctx) {
  return arc(p(9, 10), s(3), 190, 260, { knock: true, min: 24 });
}

/**
 * Monitor: a desktop screen on a stand, the anchor for monitor-play and monitor-speaker. From 24 the house
 * highlight sits in the screen's upper left. Solid: the screen fills, the highlight cuts out, the stand
 * stays lines.
 */
export default defineIcon({
  id: 'monitor',
  tier: 'rich',
  tags: ['desktop', 'computer', 'display', 'screen', 'pc', 'workstation'],
  category: 'devices',
  solid: true,
  parts: (ctx) => ({
    screen: part([monitorScreen(ctx, { fill: true })]),
    stand: part(monitorStand(ctx)),
    highlight: part([monitorHighlight(ctx)]),
  }),
});
