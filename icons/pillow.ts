import { defineIcon, part, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';

/**
 * The pillow (UI units, centrelines): a landscape cushion whose four sides sag inward and whose corners puff out
 * into soft ears. Each side is one cubic leaving its ends at `TILT` towards the middle; each ear is one cubic
 * turning between the two sides' end tangents with handles `EAR` long, so the outline is one continuous curve
 * with no visible start point.
 */
const X = [3.75, 20.25] as const; // side ends (left, right)
const Y = [5.25, 18.75] as const; // top / bottom ends
const INSET = 2.5; // how far from the ear each side starts
const TILT = (15 * Math.PI) / 180;
const SIDE = 4.25; // side handle length
const EAR = 1.75;

const f = (n: number): string => String(Math.round(n * 1000) / 1000);
const pt = ([x, y]: Vec): string => `${f(x)} ${f(y)}`;
const add = (a: Vec, b: Vec, k: number): Vec => [a[0] + b[0] * k, a[1] + b[1] * k];

export function pillowD(): string {
  const [l, r] = X;
  const [t, b] = Y;
  const c = Math.cos(TILT);
  const s = Math.sin(TILT);
  // Side ends, clockwise from the top side's left end, and each side's leaving direction at its start / end.
  const sides: { a: Vec; da: Vec; b: Vec; db: Vec }[] = [
    { a: [l + INSET, t], da: [c, s], b: [r - INSET, t], db: [-c, s] }, // top: sags down
    { a: [r, t + INSET], da: [-s, c], b: [r, b - INSET], db: [-s, -c] }, // right: sags left
    { a: [r - INSET, b], da: [-c, -s], b: [l + INSET, b], db: [c, -s] }, // bottom: sags up
    { a: [l, b - INSET], da: [s, -c], b: [l, t + INSET], db: [s, c] }, // left: sags right
  ];
  let d = `M${pt(sides[0]!.a)}`;
  sides.forEach((sd, i) => {
    d += `C${pt(add(sd.a, sd.da, SIDE))} ${pt(add(sd.b, sd.db, SIDE))} ${pt(sd.b)}`;
    const next = sides[(i + 1) % 4]!;
    // The ear: leave along the side's end tangent (reversed db), arrive along the next side's start tangent.
    d += `C${pt(add(sd.b, sd.db, -EAR))} ${pt(add(next.a, next.da, -EAR))} ${pt(next.a)}`;
  });
  return `${d}Z`;
}

/** The pillow outline at this size (`fill` in a solid). */
export const pillowOutline = ({ s }: Ctx, options: Element['options'] = {}): Element =>
  path(transformPath(pillowD(), { scale: s(1) }), options);

/**
 * Pillow: a soft cushion, sides sagging in and corners puffed into ears, with the house highlight (a short arc
 * inside the upper left) from 24px. No solid.
 */
export default defineIcon({
  id: 'pillow',
  tier: 'standard',
  tags: ['pillow', 'cushion', 'sleep', 'bed', 'rest', 'comfort'],
  category: 'actions',
  parts: (ctx) => ({
    pillow: part(
      [pillowOutline(ctx), path(transformPath('M7.25 12.25V11a2.75 2.75 0 0 1 2.75 -2.75', { scale: ctx.s(1) }), { min: 24 })],
      { origin: ctx.p(12, 12) },
    ),
  }),
});
