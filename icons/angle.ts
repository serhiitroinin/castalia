import { arc, defineIcon, part, polyline } from '@castalia/dsl';

/**
 * The angle (UI units, centrelines): a vertex low left at (3.5, 19.5), one arm along the baseline to x 21, the
 * other rising at 55° to the top of the live area, joined at the vertex with a joint reach (1.5). The measure
 * is an arc of radius 9 about the vertex, meeting both arms.
 */
const V = [3.5, 19.5] as const;
const DEG = 55;
const ARM = 20;
const R = 9;

/** Angle: two arms from a vertex and the arc that measures them. No solid. */
export default defineIcon({
  id: 'angle',
  tier: 'standard',
  tags: ['degrees', 'geometry', 'measure', 'protractor', 'vertex', 'corner'],
  category: 'design',
  parts: ({ p, s }) => {
    const a = (DEG * Math.PI) / 180;
    const tip = p(V[0] + ARM * Math.cos(a), V[1] - ARM * Math.sin(a));
    return {
      arms: part([polyline([tip, [...p(V[0], V[1]), s(1.5)], p(21, V[1])])]),
      measure: part([arc(p(V[0], V[1]), s(R), -DEG, 0)]),
    };
  },
});
