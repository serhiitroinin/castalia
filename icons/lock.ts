import { defineIcon, dot, line, part, path, roundedRect, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** True at 16px (stroke 2.25 in 24-unit space). */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * A padlock in UI units (centrelines): the body box `l r t b` with squircle `reach`, a shackle whose legs stand
 * `half` either side of the body's centre and whose arch tops out at `top`, and a keyhole: a short slot
 * (`line`), a dot, or none.
 */
export interface PadlockSpec {
  readonly l: number;
  readonly r: number;
  readonly t: number;
  readonly b: number;
  readonly reach: number;
  readonly half: number;
  readonly top: number;
  readonly keyhole: 'line' | 'dot' | 'none';
  /** Smallest pixel size the keyhole ships at. */
  readonly keyholeMin?: 16 | 20 | 24;
}

/**
 * The full-size padlock: a wide, soft body (3.5–20.5 × 11–21.25, outer reach) under a narrow shackle, legs 7
 * apart, arch topping out at 2.75, and a keyhole slot 2.25 long a little above the body's middle.
 */
export const LOCK: PadlockSpec = { l: 3.5, r: 20.5, t: 11, b: 21.25, reach: 5, half: 3.5, top: 2.75, keyhole: 'line' };

/** The keyhole slot's ends (UI units) for a body; the slot sits a little above the middle. */
const slot = ({ t, b }: PadlockSpec): [number, number] => {
  const m = (t + b) / 2 - 0.25;
  return [m - 1.125, m + 1.125];
};

/**
 * The padlock as its parts: `body` (the squircle, `fill` for a solid, with its keyhole knocked out) and
 * `shackle`. `open`: the shackle keeps its left leg in the body and its arch, and the right leg stops just
 * past the arch, lifted clear of the body by more than a stroke at every size, the way an open padlock's
 * shackle hangs free on one side.
 */
export function padlock(
  ctx: Ctx,
  { open = false, spec = LOCK, fill = false }: { open?: boolean; spec?: PadlockSpec; fill?: boolean } = {},
): { body: Element[]; shackle: Element } {
  const { p, s, solid } = ctx;
  const { l, r, t, b, reach, half } = spec;
  // At 16 an open shackle rides 0.75 higher so its free leg clears the body by a visible pixel.
  const top = spec.top - (open && is16(ctx) ? 0.75 : 0);
  const cx = (l + r) / 2;
  const arcY = top + half;
  const keyhole: Element[] = [];
  const kopt = { knock: solid && fill, ...(spec.keyholeMin ? { min: spec.keyholeMin } : {}) };
  if (spec.keyhole === 'line') {
    const [y0, y1] = slot(spec);
    keyhole.push(line(p(cx, y0), p(cx, y1), kopt));
  } else if (spec.keyhole === 'dot') {
    keyhole.push(dot(p(cx, (t + b) / 2), undefined, kopt));
  }
  // Open: the free leg stops a stroke-and-a-half above the body's top edge, never lower than the arch's end.
  const freeEnd = Math.min(t - 3.5, arcY + 0.75);
  const d = open
    ? `M${cx - half} ${t}V${arcY}a${half} ${half} 0 0 1 ${2 * half} 0V${Math.max(arcY, freeEnd)}`
    : `M${cx - half} ${t}V${arcY}a${half} ${half} 0 0 1 ${2 * half} 0V${t}`;
  return {
    body: [roundedRect(...p(l, t), s(r - l), s(b - t), s(reach), { fill }), ...keyhole],
    shackle: path(transformPath(d, { scale: s(1) })),
  };
}

/** The padlock's parts for an icon: the shackle pivots on its left leg's foot, so it can lift and swing. */
export function lockParts(ctx: Ctx, options: { open?: boolean; spec?: PadlockSpec; fill?: boolean } = {}) {
  const spec = options.spec ?? LOCK;
  const { body, shackle } = padlock(ctx, options);
  const pivot: Vec = ctx.p((spec.l + spec.r) / 2 - spec.half, spec.t);
  return {
    shackle: part([shackle], { origin: pivot }),
    body: part(body, { origin: ctx.p((spec.l + spec.r) / 2, (spec.t + spec.b) / 2) }),
  };
}

/**
 * Lock: the padlock, a soft landscape body under a round-topped shackle, with a keyhole slot. Every lock-* icon
 * and shield-lock draw this padlock (`padlock`). Solid: the body fills, the keyhole cut out, the shackle stays a
 * line. Motion: the shackle lifts a touch on hover.
 */
export default defineIcon({
  id: 'lock',
  tier: 'standard',
  tags: ['padlock', 'locked', 'secure', 'private', 'protected', 'security'],
  category: 'security',
  solid: true,
  parts: (ctx) => lockParts(ctx, { fill: true }),
  motion: { recipes: [nudge('shackle', [0, -1], 'hover', 'lift')] },
});
