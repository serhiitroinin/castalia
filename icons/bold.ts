import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';

/**
 * A heavy B drawn in outline (UI units, centrelines), the way a bold cut looks traced: one closed contour, a
 * flat stem side (5.75) and cap and base lines (3, 21), two round bowls (upper r 4.5 about (12, 7.5), lower
 * r 4.75 about (13.25, 16.25)) that overlap a little so they meet in a notch at the waist. The counters are
 * slots along each bowl's middle, 4.5 from the stem, the lines and the arcs: two 16px strokes, the gap rule.
 */
const OUT = { x: 5.25, t: 3, b: 21 } as const;
const UP = { c: [11.5, 8], r: 5 } as const;
const LO = { c: [12.5, 15.75], r: 5.25 } as const;
const SLOT_X = OUT.x + 4.5;

/** Where the two bowls' circles cross on the right (the waist notch). */
function notch(): [number, number] {
  const [x1, y1] = UP.c;
  const [x2, y2] = LO.c;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const d = Math.hypot(dx, dy);
  const a = (UP.r ** 2 - LO.r ** 2 + d * d) / (2 * d);
  const h = Math.sqrt(UP.r ** 2 - a * a);
  const mx = x1 + (a * dx) / d;
  const my = y1 + (a * dy) / d;
  // The crossing on the right of the line between the centres.
  return [+(mx + (h * dy) / d).toFixed(4), +(my - (h * dx) / d).toFixed(4)];
}

/** Bold: an outlined heavy B with slot counters. A glyph: no solid. */
export default defineIcon({
  id: 'bold',
  tier: 'lean',
  glyph: true,
  tags: ['strong', 'weight', 'heavy', 'text', 'format', 'font'],
  category: 'text-editing',
  parts: ({ p, s }) => {
    const [nx, ny] = notch();
    const d =
      `M${OUT.x} ${OUT.t}H${UP.c[0]}A${UP.r} ${UP.r} 0 0 1 ${nx} ${ny}` +
      `A${LO.r} ${LO.r} 0 0 1 ${LO.c[0]} ${OUT.b}H${OUT.x}Z`;
    return {
      letter: part([
        path(transformPath(d, { scale: s(1) })),
        line(p(SLOT_X, UP.c[1]), p(UP.c[0], UP.c[1])),
        line(p(SLOT_X, LO.c[1]), p(LO.c[0], LO.c[1])),
      ]),
    };
  },
});
