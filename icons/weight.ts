import { defineIcon, part, path, polyline, transformPath } from '@castalia/dsl';

/**
 * The kettlebell (UI units, centrelines): a round body (radius 6.75 about (12, 14.25)) standing on a flat base at
 * y 20.25, and an arched handle rising from the body's shoulders to y 3.
 */
export const KETTLE = { cx: 12, cy: 14.25, R: 6.75, base: 20.25, handle: { x: 4, top: 3, reach: 3.5 } } as const;

/**
 * Weight: a kettlebell, one round body on a flat base under a wide arched handle. Tells itself from dumbbell (two
 * plates on a bar) and from scale (a flat platform with a dial). Motion-free, no solid.
 */
export default defineIcon({
  id: 'weight',
  tier: 'standard',
  tags: ['kettlebell', 'gym', 'fitness', 'strength', 'workout', 'heavy'],
  category: 'health',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { cx, cy, R, base, handle } = KETTLE;
    const half = Math.sqrt(R * R - (base - cy) ** 2);
    const body = `M${cx - half} ${base}H${cx + half}A${R} ${R} 0 1 0 ${cx - half} ${base}Z`;
    // the handle legs meet the body where its outline crosses x = cx ± handle.x
    const foot = cy - Math.sqrt(R * R - handle.x ** 2);
    const [l, r] = [cx - handle.x, cx + handle.x];
    return {
      body: part([path(transformPath(body, { scale: s(1) }))]),
      handle: part([
        polyline([
          [...p(l, foot), 0],
          [...p(l, handle.top), s(handle.reach)],
          [...p(r, handle.top), s(handle.reach)],
          [...p(r, foot), 0],
        ]),
      ]),
    };
  },
});
