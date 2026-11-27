import { circle, defineIcon, line, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/** The pair's ink box: heads' tops and stems' feet, centred on the canvas. */
const [TOP, BOTTOM] = [3.75, 20.25];

const f = (n: number): string => String(Math.round(n * 1000) / 1000);

/**
 * One bud (UI units, centrelines), the left one: a round head on the live area's left edge, 1 below its top, and a
 * stem dropping from the head's inner side to 1 above the floor (so the pair sits centred and not too tall), one outline with it. The stem's inner wall
 * runs on the head's inner tangent, so the bud stands straight; its outer wall meets the head's underside.
 * The stem ends in a full round. Sizes follow the stroke: the stem is two strokes wide plus a quarter (so it
 * keeps a counter), and the head shrinks just enough at 20 and 16 to keep two strokes between the pair.
 * `mirror` draws the right bud.
 */
function budPath(ctx: Ctx, mirror: boolean): string {
  const k = strokeK(ctx);
  const R = Math.min(3.75, (18.5 - 2 * k) / 4);
  const w = 2 * k + 0.25;
  const [cx, cy, yb] = [2.75 + R, TOP + R, BOTTOM - w / 2];
  const xi = cx + R;
  const xo = xi - w;
  const yi = cy + Math.sqrt(R * R - (xo - cx) * (xo - cx));
  // The head's arc runs from the stem's outer wall round the outside to the top: more than a half turn
  // only while that wall meets the head right of its centre.
  const large = xo > cx ? 1 : 0;
  const X = (x: number) => f(mirror ? 24 - x : x);
  const sw = mirror ? 0 : 1;
  const rw = f(w / 2);
  return [
    `M${X(cx)} ${f(cy - R)}`,
    `A${f(R)} ${f(R)} 0 0 ${sw} ${X(xi)} ${f(cy)}`,
    `V${f(yb)}`,
    `A${rw} ${rw} 0 0 ${sw} ${X(xo)} ${f(yb)}`,
    `V${f(yi)}`,
    `A${f(R)} ${f(R)} 0 ${large} ${sw} ${X(cx)} ${f(cy - R)}Z`,
  ].join('');
}

/**
 * The bud at 16, where a stem two strokes wide would be as wide as the head and the pair would read as two
 * blobs: the head stays a ring (r 3.5) and the stem becomes one stroke, leaving the head's underside on its
 * inner half. The light stems put the weight up in the heads, so the pair drops 0.75 to sit centred.
 */
function budLines(ctx: Ctx, mirror: boolean): Element[] {
  const { p, s } = ctx;
  const R = 3.5;
  const [cx, cy] = [2.75 + R, TOP + R + 0.75];
  const x = cx + R * 0.6;
  const y = cy + Math.sqrt(R * R - (x - cx) * (x - cx));
  const X = (v: number) => (mirror ? 24 - v : v);
  return [circle(p(X(cx), cy), s(R)), line(p(X(x), y), p(X(x), BOTTOM + 0.5))];
}

/** Earbuds: a pair of in-ear buds, each a round head with a stem, mirrored with the stems on the inside. No solid. */
export default defineIcon({
  id: 'earbuds',
  tier: 'standard',
  tags: ['earphones', 'airpods', 'audio', 'wireless', 'music', 'listen'],
  category: 'devices',
  parts: (ctx) => {
    const bud = (mirror: boolean) =>
      strokeK(ctx) > 2 ? budLines(ctx, mirror) : [path(transformPath(budPath(ctx, mirror), { scale: ctx.s(1) }))];
    return { left: part(bud(false)), right: part(bud(true)) };
  },
});
