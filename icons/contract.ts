import { defineIcon, part, path, polygon, transformPath, type Ctx } from '@castalia/dsl';

const n = (x: number): string => String(Math.round(x * 1000) / 1000);

/** file.ts's page (it exports nothing; numbers copied): 16×19, reach 5, cut top-right corner with a rounded fold. */
function page({ p, s, r }: Ctx) {
  return [
    polygon([p(14, 2.5), [...p(4, 2.5), r.outer], [...p(4, 21.5), r.outer], [...p(20, 21.5), r.outer], p(20, 8.5)]),
    path(transformPath('M14 2.5V6.3a2.2 2.2 0 0 0 2.2 2.2H20', { scale: s(1) })),
  ];
}

/**
 * The signature: a quick cursive scribble, two uneven loops-without-loops (peaks and troughs with level
 * tangents, each hump narrower and lower than the last) and a short rising tail, in the box x0..x1, y0..y1.
 */
function scribble(x0: number, x1: number, y0: number, y1: number): string {
  const pts: [number, number][] = [
    [0, 0.75], [0.17, 0], [0.4, 1], [0.6, 0.2], [0.78, 0.9], [1, 0.4],
  ];
  const P = pts.map(([u, v]) => [x0 + u * (x1 - x0), y0 + v * (y1 - y0)] as const);
  let d = `M${n(P[0]![0])} ${n(P[0]![1])}`;
  for (let i = 1; i < P.length; i++) {
    const [ax, ay] = P[i - 1]!, [bx, by] = P[i]!;
    const h = 0.5 * (bx - ax);
    // level tangents at every extreme; the first leg leaves the start already rising.
    const c1 = i === 1 ? [ax + 0.35 * h, ay - 0.6 * (ay - by)] : [ax + h, ay];
    const c2 = i === P.length - 1 ? [bx - 0.5 * h, by + 0.3 * (ay - by)] : [bx - h, by];
    d += `C${n(c1[0]!)} ${n(c1[1]!)} ${n(c2[0]!)} ${n(c2[1]!)} ${n(bx)} ${n(by)}`;
  }
  return d;
}

/**
 * Contract: file's page with a signature at the bottom, a scribble above a signature line, and one text
 * line top left from 20px. Every gap is one stroke of ink at each size, so the scribble grows at 24 and
 * keeps clear of the fold at 16. No solid.
 */
export default defineIcon({
  id: 'contract',
  tier: 'standard',
  tags: ['agreement', 'signature', 'sign', 'legal', 'terms', 'deal'],
  category: 'files',
  parts: (ctx) => {
    const { s, stroke } = ctx;
    const k = stroke / s(1);
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    const pitch = 2 * k + 0.25; // centreline distance for one stroke of ink gap
    const lineY = Math.min(18.5, 21.5 - pitch);
    const big = k <= 2;
    const top = big ? 7.5 + pitch : 9.5;
    const bottom = lineY - pitch;
    return {
      page: part(page(ctx)),
      text: part([path(T('M8 7.5h3'), { min: 20 })]),
      signature: part([path(T(big ? scribble(8, 16, top, bottom) : scribble(8.5, 12.5, top, bottom))), path(T(`M8 ${n(lineY)}H16`))]),
    };
  },
});
