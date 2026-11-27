import { defineIcon, part, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { figure16, head, limb } from './skateboarding.ts';

/** The hull (UI units): pointed ends on y 16.5, the deck rising 1 to the middle, the keel dropping 4.5. */
const HULL = 'M2.75 16.5C7.5 15.25 16.5 15.25 21.25 16.5C17.5 21 6.5 21 2.75 16.5Z';

/** The paddle shaft runs between these points; a blade sits on each end. */
const SHAFT: readonly [Vec, Vec] = [[4.5, 12], [19.5, 7.25]];
/** Blade length along the shaft and half its width. */
const BLADE = { len: 4.25, half: 1.25 } as const;

/** A blade (UI units): a pointed leaf along the shaft, from `tip` back toward the shaft by BLADE.len. */
function bladeD(tip: Vec, toward: Vec): string {
  const dx = toward[0] - tip[0];
  const dy = toward[1] - tip[1];
  const L = Math.hypot(dx, dy);
  const u: Vec = [dx / L, dy / L];
  const n: Vec = [-u[1], u[0]];
  const end: Vec = [tip[0] + u[0] * BLADE.len, tip[1] + u[1] * BLADE.len];
  const q = (t: number, w: number): string =>
    `${(tip[0] + u[0] * BLADE.len * t + n[0] * w).toFixed(3)} ${(tip[1] + u[1] * BLADE.len * t + n[1] * w).toFixed(3)}`;
  const k = BLADE.half * 1.33;
  return `M${tip[0]} ${tip[1]}C${q(0, k)} ${q(1, k * 0.5)} ${end[0].toFixed(3)} ${end[1].toFixed(3)}C${q(1, -k * 0.5)} ${q(0, -k)} ${tip[0]} ${tip[1]}Z`;
}

function paddle(ctx: Ctx): Element[] {
  const [a, b] = SHAFT;
  const sc = { scale: ctx.s(1) };
  return [
    path(transformPath(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, sc)),
    path(transformPath(bladeD(a, b), sc)),
    path(transformPath(bladeD(b, a), sc)),
  ];
}

/**
 * Kayak: a paddler sitting in a long pointed kayak, side view, holding a double-bladed paddle across the body, one
 * leaf blade on each end. The paddler is the sports figures' head over a short trunk that drops into the cockpit.
 * No solid.
 */
export default defineIcon({
  id: 'kayak',
  tier: 'standard',
  tags: ['kayak', 'canoe', 'paddle', 'boat', 'water', 'rowing'],
  category: 'sports',
  parts: (ctx) => {
    const small = figure16(ctx);
    return {
      paddler: part([head(ctx, small ? [12, 3.75] : [12, 4.5]), limb(ctx, [[12, small ? 8.25 : 8.5], [12, 13.5]])]),
      paddle: part(paddle(ctx)),
      hull: part([path(transformPath(HULL, { scale: ctx.s(1) }))]),
    };
  },
});
