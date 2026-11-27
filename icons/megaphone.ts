import { defineIcon, part, polygon, polyline, type Ctx } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * The horn (UI units, centrelines): one soft polygon like volume's speaker, a short mouthpiece box
 * (x 2.75–7, y 9–15) flaring into a long cone whose mouth is the vertical at x 20 (y 3–21), so the bell is
 * three times the mouthpiece and the horn runs the width of the live area (the speaker's cone stops at the
 * middle). Outer corners reach 2, the box-to-cone joints 1.2, the mouth lips 1.5.
 */
export const HORN = { l: 2.75, joint: 7, mouth: 20, box: [9, 15] as const, cone: [3, 21] as const } as const;
/** The handle: a squircle U under the cone, x 8.5–14, its floor at y 21.5 (reach 1.5), its counter a
 * full 16px stroke wide. */
export const HANDLE = { l: 8.5, r: 14, floor: 21.5, reach: 1.5 } as const;

/** Y of the cone's lower edge at `x`. */
export function coneFloor(x: number): number {
  const { joint, mouth, box, cone } = HORN;
  return box[1] + ((cone[1] - box[1]) * (x - joint)) / (mouth - joint);
}

/** The horn outline (filled in solid). */
export function horn({ p, s }: Ctx, options: { fill?: boolean } = { fill: true }) {
  const { l, joint, mouth, box, cone } = HORN;
  return polygon(
    [
      [...p(l, box[0]), s(2)],
      [...p(joint, box[0]), s(1.2)],
      [...p(mouth, cone[0]), s(1.5)],
      [...p(mouth, cone[1]), s(1.5)],
      [...p(joint, box[1]), s(1.2)],
      [...p(l, box[1]), s(2)],
    ],
    options,
  );
}

/** The handle, hanging from the cone's lower edge (always a line). */
export function handle({ p, s }: Ctx) {
  const { l, r, floor, reach } = HANDLE;
  return polyline([p(l, coneFloor(l)), [...p(l, floor), s(reach)], [...p(r, floor), s(reach)], p(r, coneFloor(r))]);
}

/** The megaphone's parts, shared by megaphone-off. */
export function megaphoneParts(ctx: Ctx) {
  return {
    horn: part([horn(ctx)], { origin: ctx.p(HANDLE.l, coneFloor(HANDLE.l)) }),
    handle: part([handle(ctx)]),
  };
}

/**
 * Megaphone: a bullhorn pointing right, a mouthpiece flaring into a wide bell, with a handle underneath.
 * Solid: the horn fills, the handle stays a line. Motion: the horn rocks on hover, as if called through.
 */
export default defineIcon({
  id: 'megaphone',
  tier: 'standard',
  tags: ['announcement', 'bullhorn', 'loudspeaker', 'marketing', 'promote', 'campaign'],
  category: 'communication',
  solid: true,
  parts: (ctx) => megaphoneParts(ctx),
  motion: { recipes: [wiggle('horn')] },
});
