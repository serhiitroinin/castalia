import { arc, circle, defineIcon, dot, part, roundedRect, type Ctx, type Element, type ElementOptions } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { is16 } from './home.ts';

/** A box in UI units (centrelines). */
export interface Box {
  readonly l: number;
  readonly r: number;
  readonly t: number;
  readonly b: number;
}

/**
 * The appliance family's cabinet: a front-on box at the `r.inner` reach (3.5), crisper than a container, so it
 * reads as a machine. Portrait appliances (washing-machine, dishwasher, oven) share `APPLIANCE`; the refrigerator
 * is narrower and the microwave a landscape box.
 */
export const APPLIANCE: Box = { l: 4.25, r: 19.75, t: 2.75, b: 21.25 };

export function cabinet({ p, s, r }: Ctx, { l, r: right, t, b }: Box = APPLIANCE, opts: ElementOptions = {}): Element {
  return roundedRect(...p(l, t), s(right - l), s(b - t), r.inner, opts);
}

/**
 * Washing machine: the cabinet, two control knobs (dots) top left and a big round porthole low in the door, with
 * the house highlight inside it from 24px. At 16 the porthole shrinks (r 4.5 → 3.25) and one knob goes, so each keeps
 * a stroke of air. No solid.
 */
export default defineIcon({
  id: 'washing-machine',
  tier: 'rich',
  tags: ['washer', 'laundry', 'clothes', 'spin', 'drum', 'laundromat'],
  category: 'home',
  parts: (ctx) => {
    const { p, s } = ctx;
    const small = is16(ctx);
    const c: [number, number] = small ? [12, 13.5] : [12, 14];
    const rr = small ? 3.25 : 4.5;
    const knobs = small ? [8.25] : [8, 11];
    return {
      cabinet: part([cabinet(ctx)]),
      knobs: part(knobs.map((x) => dot(p(x, 6.25)))),
      door: part([circle(p(...c), s(rr)), arc(p(...c), s(rr - 2), 190, 260, { min: 24 })], { origin: p(...c) }),
    };
  },
  motion: { recipes: [wiggle('door', 'hover', 'spin')] },
});
