import { defineIcon, part, path, polygon, type Ctx, type Element } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/** Picket left edges and width per size (UI units): three pickets from 20, two wider ones at 16. */
const pickets = (k: number): { xs: number[]; w: number } =>
  k > 2 ? { xs: [4.75, 14.25], w: 5 } : k > 1.6 ? { xs: [2.75, 10.15, 17.55], w: 3.7 } : { xs: [2.75, 10, 17.25], w: 4 };

/** Rails and picket heights (UI units). */
const FENCE = { top: 2.75, shoulder: 6, bottom: 21.25, rails: [9.5, 16] } as const;

/** One picket x `l`–`l + w`: a pointed top (reach 1.5), square foot on the ground. */
function picket({ p, s }: Ctx, l: number, w: number, options: Element['options']): Element {
  const { top, shoulder, bottom } = FENCE;
  return polygon(
    [
      [...p(l, bottom), s(1.2)],
      [...p(l, shoulder), s(1.2)],
      [...p(l + w / 2, top), s(1.5)],
      [...p(l + w, shoulder), s(1.2)],
      [...p(l + w, bottom), s(1.2)],
    ],
    options,
  );
}

/**
 * Fence: pointed pickets (three from 20, two at 16) joined by two rails, the rails running out to the edge
 * where the pickets leave room. Solid: the pickets fill.
 */
export default defineIcon({
  id: 'fence',
  tier: 'standard',
  tags: ['picket', 'garden', 'boundary', 'yard', 'barrier', 'enclosure'],
  category: 'home',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    const { xs, w } = pickets(strokeK(ctx));
    const fill = ctx.solid ? { fill: true as const } : {};
    // Rail runs: before the first picket (if there is room), between pickets and after the last.
    const edges = [2.5, ...xs.flatMap((x) => [x, x + w]), 21.5];
    const runs: [number, number][] = [];
    for (let i = 0; i < edges.length; i += 2) if (edges[i + 1]! - edges[i]! > 1) runs.push([edges[i]!, edges[i + 1]!]);
    return {
      pickets: part(xs.map((x) => picket(ctx, x, w, fill))),
      // Each rail is one path, its runs as subpaths, broken where the pickets stand in front of it.
      rails: part(FENCE.rails.map((y) => path(runs.map(([a, b]) => `M${p(a, y).join(' ')}H${p(b, y)[0]}`).join('')))),
    };
  },
});
