import { defineIcon, part, path, roundedRect, type Ctx } from '@castalia/dsl';
import { pop } from './_motion.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The chip (UI units, centrelines): a squircle die 4.75–19.25 square (reach 3.5, so its straight runs are
 * 8.25–15.75), pins leaving every side to the 2.75 / 21.25 keyline, and a core square inside.
 * 20 and up: three pins a side, at 12 and 3 either side of it (3.6 at 20, so the pins keep a stroke apart),
 * all on the straight runs; the core is 9–15 (reach 2), more than a stroke of counter from the die.
 * 16: two pins a side, in line with the edges of a smaller core (9.375–14.625), so every counter stays 2.25
 * and the pins and core edges snap to the same pixel columns.
 */
export function cpuGeom(ctx: Ctx) {
  const k = strokeK(ctx);
  return k > 2
    ? { lo: 4.875, hi: 19.125, out: [2.625, 21.375] as const, pins: [9.375, 14.625], core: [9.375, 14.625] as const }
    : { lo: 4.75, hi: 19.25, out: [2.75, 21.25] as const, pins: [12 - Math.max(3, 2 * k), 12, 12 + Math.max(3, 2 * k)], core: [9, 15] as const };
}

/** The die outline (`fill` in the solid). */
export function cpuDie(ctx: Ctx, options: { fill?: boolean } = {}) {
  const { p, s } = ctx;
  const { lo, hi } = cpuGeom(ctx);
  return roundedRect(...p(lo, lo), s(hi - lo), s(hi - lo), s(3.5), options);
}

/** Every pin, as one path of short strokes from the die out to the keyline. Stays lines in the solid. */
export function cpuPins(ctx: Ctx) {
  const { p } = ctx;
  const { lo, hi, out, pins } = cpuGeom(ctx);
  const seg = (a: readonly [number, number], b: readonly [number, number]) => {
    const [x1, y1] = p(...a);
    const [x2, y2] = p(...b);
    return `M${x1} ${y1}L${x2} ${y2}`;
  };
  const d = pins
    .flatMap((v) => [
      seg([v, out[0]], [v, lo]),
      seg([hi, v], [out[1], v]),
      seg([v, hi], [v, out[1]]),
      seg([lo, v], [out[0], v]),
    ])
    .join('');
  return path(d);
}

/** The core square (cut out of the filled die in the solid). */
export function cpuCore(ctx: Ctx) {
  const { p, s } = ctx;
  const [a, b] = cpuGeom(ctx).core;
  return roundedRect(...p(a, a), s(b - a), s(b - a), s(strokeK(ctx) > 2 ? 1.5 : 2), { knock: true });
}

/**
 * CPU: a square die with pins on all four sides (three a side, two at 16) and a core square. Solid: the die
 * fills and the core cuts out; the pins stay lines. Motion: the core pops on hover.
 */
export default defineIcon({
  id: 'cpu',
  tier: 'standard',
  tags: ['chip', 'processor', 'microchip', 'hardware', 'semiconductor', 'computing'],
  category: 'devices',
  solid: true,
  parts: (ctx) => ({
    pins: part([cpuPins(ctx)]),
    die: part([cpuDie(ctx, { fill: true })]),
    core: part([cpuCore(ctx)], { origin: ctx.p(12, 12) }),
  }),
  motion: { recipes: [pop(['core'], 'hover', 'pulse')] },
});
