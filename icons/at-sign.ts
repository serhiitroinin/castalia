import { circle, defineIcon, part, path, transformPath } from '@castalia/dsl';

/**
 * The @ (UI units, centrelines): an inner ring r 3.75 about the centre, and one stroke that drops from the
 * ring's top-right as a stem on its right side, hooks under (r 2.75) and climbs to meet the outer ring at
 * its east point, then runs round it anticlockwise (r 9.25, on the circle keyline) and stops at 65°, low
 * right, leaving the opening the tail reads through.
 */
export const AT = { inner: 3.75, outer: 9.25, hook: 2.75, stemTop: 8.25, stemFoot: 13.5, end: 65 } as const;

/** At-sign: the @ drawn as strokes, an inner ring and an outer open ring with the tail. A glyph: no solid. */
export default defineIcon({
  id: 'at-sign',
  tier: 'lean',
  glyph: true,
  tags: ['at', 'mention', 'email', 'address', 'handle', 'username'],
  category: 'communication',
  parts: ({ p, s }) => {
    const { inner, outer, hook, stemTop, stemFoot, end } = AT;
    const x = 12 + inner;
    const t = (end * Math.PI) / 180;
    const f = (n: number) => +n.toFixed(4);
    const [ex, ey] = [f(12 + outer * Math.cos(t)), f(12 + outer * Math.sin(t))];
    const d = `M${x} ${stemTop}V${stemFoot}A${hook} ${hook} 0 0 0 ${x + 2 * hook} ${stemFoot}V12A${outer} ${outer} 0 1 0 ${ex} ${ey}`;
    return {
      at: part([circle(p(12, 12), s(inner)), path(transformPath(d, { scale: s(1) }))], { origin: p(12, 12) }),
    };
  },
});
