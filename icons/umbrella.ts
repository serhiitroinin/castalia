import { arc, defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { n, strokeK } from './cloud.ts';

/**
 * The umbrella (UI units): the canopy a half disc of 9.25 on the axis x 12 (its crown ink on the live area), the
 * hem three shallow scallops between the rib tips, the shaft dropping from the middle scallop to a J handle.
 */
export const UMB = { c: [12, 11.25] as const, R: 9.25, scallops: 3, sag: 1.25 } as const;

/** The canopy as one closed path: the dome, then the hem's scallops back from right to left. */
export function canopyShape(ctx: Ctx, options: { fill?: boolean } = {}): Element {
  const { c, R, scallops, sag } = UMB;
  const x0 = c[0] - R;
  const w = (2 * R) / scallops;
  // An arc through both rib tips rising `sag` in the middle: radius from chord w and sagitta.
  const r = (w * w) / (8 * sag) + sag / 2;
  let d = `M${n(x0)} ${n(c[1])}A${n(R)} ${n(R)} 0 0 1 ${n(c[0] + R)} ${n(c[1])}`;
  for (let i = scallops - 1; i >= 0; i--) d += `A${n(r)} ${n(r)} 0 0 0 ${n(x0 + i * w)} ${n(c[1])}`;
  return path(transformPath(`${d}Z`, { scale: ctx.s(1) }), options);
}

/** Shaft and J handle as one path, from the middle scallop's crest down to the hook (opening up-left). */
export function handleShape(ctx: Ctx): Element {
  const k = strokeK(ctx);
  const { c, sag } = UMB;
  const hr = k > 2 ? 2.25 : 2; // hook radius: a stroke of room inside at 16
  const yb = 22 - k / 2 - hr; // hook centre: its bottom ink on the floor
  const d = `M${n(c[0])} ${n(c[1] - sag)}L${n(c[0])} ${n(yb)}A${n(hr)} ${n(hr)} 0 0 1 ${n(c[0] - 2 * hr)} ${n(yb)}`;
  return path(transformPath(d, { scale: ctx.s(1) }));
}

/**
 * Umbrella: a domed canopy with a scalloped hem, a straight shaft and a J handle hooking left; from 24 the house
 * highlight inside the dome's upper left. Solid: the canopy fills, the highlight cut out; the shaft stays a line.
 * Motion: a wiggle on hover.
 */
export default defineIcon({
  id: 'umbrella',
  tier: 'rich',
  tags: ['rain', 'weather', 'protection', 'insurance', 'cover', 'shelter'],
  category: 'weather',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const { c, R } = UMB;
    return {
      canopy: part(
        [canopyShape(ctx, { fill: true }), arc(p(...c), s(R - 3), 220, 255, { knock: solid, min: 24 })],
        { origin: p(c[0], c[1] - R) },
      ),
      handle: part([handleShape(ctx)], { origin: p(...c) }),
    };
  },
  motion: { recipes: [wiggle('canopy')] },
});
