import { defineIcon, dot, line, part, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { strokeK } from './coin.ts';
import { is16 } from './heart-plus.ts';

/**
 * The sword laid out upright about (12 12) in UI units, `u` running down the axis from the tip: the blade from its
 * point (u -12) to the guard (u 4), tapering to the point over its last 3.5; the crossguard `guardHalf` either side of
 * the axis; the grip down to u 8.75 and a round pommel below it.
 */
export const SWORD = {
  tip: -12,
  shoulder: -8.5,
  guard: 4,
  guardHalf: 4,
  grip: 8.75,
  pommel: 10.25,
  pommelR: 1.5,
} as const;

export type SwordShape = { -readonly [K in keyof typeof SWORD]: number };

/**
 * Blade half width (UI units, centreline): 1.75, or a stroke and a quarter at 16 and 20, so its two edges keep a
 * stroke of air even after snapping on the diagonal.
 */
export const bladeHalf = (ctx: Ctx): number => Math.max(1.75, strokeK(ctx) + 0.25);

/** A point of the upright sword (`v` across, `u` along) turned `deg` clockwise about (12 12), in UI units. */
export function swordPoint(deg: number, v: number, u: number): Vec {
  const a = (deg * Math.PI) / 180;
  const [c, sn] = [Math.cos(a), Math.sin(a)];
  return [12 + v * c - u * sn, 12 + v * sn + u * c];
}

export interface SwordElements {
  blade: Element;
  guard: Element;
  grip: Element;
  pommel: Element;
}

/**
 * The sword turned `deg` clockwise (45: point to the upper right): an open blade outline whose ends land on the
 * guard (`thin`: a single stroke from the guard to the point), the crossguard, the grip and the pommel (a disc).
 */
export function swordElements(ctx: Ctx, deg: number, shape: SwordShape = SWORD, { thin = false } = {}): SwordElements {
  const { p, s } = ctx;
  const w = bladeHalf(ctx);
  const at = (v: number, u: number, r?: number): [number, number] | [number, number, number] => {
    const [x, y] = p(...swordPoint(deg, v, u));
    return r === undefined ? [x, y] : [x, y, s(r)];
  };
  return {
    blade: thin
      ? line(p(...swordPoint(deg, 0, shape.guard)), p(...swordPoint(deg, 0, shape.tip)))
      : polyline([
          at(-w, shape.guard),
          at(-w, shape.shoulder, 1.2),
          at(0, shape.tip, 1.2),
          at(w, shape.shoulder, 1.2),
          at(w, shape.guard),
        ]),
    guard: line(
      p(...swordPoint(deg, -shape.guardHalf, shape.guard)),
      p(...swordPoint(deg, shape.guardHalf, shape.guard)),
    ),
    // The grip starts a little below the guard (half a unit, a whole one at 16): its ink still joins the guard's,
    // but it never runs alongside or into the blade's edges once the diagonal is snapped.
    grip: line(p(...swordPoint(deg, 0, shape.guard + (is16(ctx) ? 1 : 0.5))), p(...swordPoint(deg, 0, shape.grip))),
    pommel: dot(p(...swordPoint(deg, 0, shape.pommel)), s(shape.pommelR)),
  };
}

/**
 * Sword: one straight sword on the diagonal, point to the upper right: a pointed blade in outline, a crossguard,
 * the grip and a round pommel. No solid.
 */
export default defineIcon({
  id: 'sword',
  tier: 'rich',
  tags: ['weapon', 'blade', 'fight', 'attack', 'knight', 'battle'],
  category: 'gaming',
  parts: (ctx) => {
    const { blade, guard, grip, pommel } = swordElements(ctx, 45);
    return { sword: part([blade, guard, grip, pommel]) };
  },
});
