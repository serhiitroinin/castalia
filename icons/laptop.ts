import { arc, defineIcon, line, part, roundedRect, type Ctx, type ElementOptions } from '@castalia/dsl';
import { is16, MONITOR } from './monitor.ts';

/**
 * The laptop (UI units, centrelines): an open landscape squircle screen, inset 1.5 from the live area's
 * sides (4.25–19.75) with the monitor's corner reach (4.5), and below it a flat base wider than the screen,
 * running the full live width (2.75–21.25). At 16 the screen's floor rises a quarter and the base drops a
 * quarter so the hinge gap keeps a stroke of air.
 */
export const LAPTOP = { l: 4.25, r: 19.75, t: 3.75, b: 16, reach: MONITOR.reach, base: { l: 2.75, r: 21.25, y: 20 } } as const;

/** Per-size geometry: the screen's floor and the base line. */
export function laptopGeom(ctx: Ctx) {
  return is16(ctx) ? { ...LAPTOP, b: LAPTOP.b - 0.25, baseY: LAPTOP.base.y + 0.5 } : { ...LAPTOP, baseY: LAPTOP.base.y };
}

/** The screen outline (`fill` in solid). */
export function laptopScreen(ctx: Ctx, options: ElementOptions = {}) {
  const { p, s } = ctx;
  const { l, r, t, b, reach } = laptopGeom(ctx);
  return roundedRect(...p(l, t), s(r - l), s(b - t), s(reach), options);
}

/** The base: one flat line, wider than the screen. */
export function laptopBase(ctx: Ctx) {
  const { base, baseY } = laptopGeom(ctx);
  return line(ctx.p(base.l, baseY), ctx.p(base.r, baseY));
}

/**
 * Laptop: an open screen above a flat base that runs wider than it. From 24 the house highlight sits in the
 * screen's upper left, where the monitor's does. Solid: the screen fills, the highlight cuts out, the base
 * stays a line.
 */
export default defineIcon({
  id: 'laptop',
  tier: 'rich',
  tags: ['computer', 'notebook', 'pc', 'macbook', 'portable', 'work'],
  category: 'devices',
  solid: true,
  parts: (ctx) => ({
    screen: part([laptopScreen(ctx, { fill: true })]),
    base: part([laptopBase(ctx)]),
    highlight: part([arc(ctx.p(10, 10.25), ctx.s(3), 190, 260, { knock: true, min: 24 })]),
  }),
});
