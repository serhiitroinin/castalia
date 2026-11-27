import { defineIcon, geometry as G, parsePath, part, path, transformPath, type Ctx, type Element, type ElementOptions, type Vec } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * The pencil's numbers (UI units, drawn upright pointing left about the canvas centre): the body runs from the
 * shoulders at x 7.4 to a round end (radius = half width, centre x 18.04); the point narrows from the shoulders to
 * a soft tip (r 0.8) whose flat sits at x 2.69, y 12 ± 0.69. Half width 3.16 (y 8.84–15.16). Bands at the shoulder
 * and at 15.16. The source every pencil in the set derives from.
 */
export const PENCIL = { shoulder: 7.4, end: 18.04, half: 3.16, tip: 2.69, tipHalf: 0.69, tipR: 0.8, bands: [7.4, 15.16] } as const;

/**
 * The pencil's body as path data (UI units, upright, pointing left): `shift` slides it along its axis, `stretch`
 * lengthens it at the round end (pencil-ruler's long pencil). Neither changes the point or the width.
 */
export function pencilBody({ shift = 0, stretch = 0 }: { shift?: number; stretch?: number } = {}): string {
  const { shoulder, end, half, tip, tipHalf, tipR } = PENCIL;
  const [t, b] = [12 - half, 12 + half];
  const n = (v: number) => String(Math.round(v * 1e4) / 1e4);
  return (
    `M${n(shoulder + shift)} ${n(t)}H${n(end + shift + stretch)}a${half} ${half} 0 0 1 0 ${n(2 * half)}` +
    `H${n(shoulder + shift)}L${n(tip + shift)} ${n(12 + tipHalf)}a${tipR} ${tipR} 0 0 1 0 ${n(-2 * tipHalf)}Z`
  );
}

/** A band across the body at `x` (UI units, upright), path data. */
export const pencilBand = (x: number): string => `M${Math.round(x * 1e4) / 1e4} ${12 - PENCIL.half}v${2 * PENCIL.half}`;

/** pencil.ts's drawing, upright and pointing left: body with round end and point, two bands. */
export const PENCIL_BODY = pencilBody();
export const PENCIL_BANDS = PENCIL.bands.map(pencilBand) as readonly string[];

/**
 * Path data authored in UI units (upright, about the canvas centre) turned by `rotate`° (clockwise on screen),
 * scaled by `k` about the centre and moved so the centre lands on `at`, then scaled to the target's units.
 */
export function placed({ s }: Ctx, d: string, { rotate = -45, k = 1, at = [12, 12] }: { rotate?: number; k?: number; at?: Vec } = {}, options: ElementOptions = {}): Element {
  const a = (rotate * Math.PI) / 180;
  const [cos, sin] = [Math.cos(a), Math.sin(a)];
  const f = ([x, y]: Vec): Vec => {
    const [dx, dy] = [x - 12, y - 12];
    return [s(at[0] + k * (dx * cos - dy * sin)), s(at[1] + k * (dx * sin + dy * cos))];
  };
  return path(G.subpathsToD(parsePath(d).map((sp) => G.mapSubpath(sp, f))), options);
}

/**
 * The pencil at `k` and `at` (45°, point bottom left): the body (filled in solid) and, from `min`, its bands
 * (`bands` picks which, by index into PENCIL.bands; default both).
 */
export function pencilAt(
  ctx: Ctx,
  k = 1,
  at: Vec = [12, 12],
  min: 16 | 20 | 24 | null = 20,
  bands: readonly number[] = [0, 1],
): Element[] {
  const body = placed(ctx, PENCIL_BODY, { k, at }, { fill: true });
  if (min === null) return [body];
  return [body, ...bands.map((i) => placed(ctx, PENCIL_BANDS[i]!, { k, at }, { knock: true, min }))];
}

/**
 * Short, stubby pencil at 45°: a body with a round end, a soft point, and two ferrule bands from
 * 20px. Drawn upright (pointing left) and rotated. Solid: filled with the bands cut out. Exports the pencil
 * for every pencil-* and *-edit icon.
 */
export default defineIcon({
  id: 'pencil',
  tier: 'standard',
  tags: ['edit', 'write', 'compose', 'draw', 'rename'],
  category: 'actions',
  solid: true,
  parts: ({ p, s }) => {
    // Turned by transformPath about the canvas centre (pencilAt's `placed` lands within a thousandth of it).
    const T = (d: string): string => transformPath(d, { rotate: -45, scale: s(1) });
    return {
      pencil: part(
        [
          path(T(PENCIL_BODY), { fill: true }),
          ...PENCIL_BANDS.map((d) => path(T(d), { knock: true, min: 20 })),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
  motion: { recipes: [wiggle('pencil')] },
});
