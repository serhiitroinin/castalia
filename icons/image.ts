import {
  circle,
  defineIcon,
  dot,
  elementGeometry,
  geometry as G,
  part,
  path,
  polyline,
  roundedRect,
  type Ctx,
  type Element,
  type Subpath,
  type Vec,
} from '@castalia/dsl';

/** Frame: the squircle square of `square-check` (centreline 3–21, reach 5). */
export const FRAME = { x: 3, y: 3, size: 18 } as const;

/**
 * Sun, top left. 24: ring r 2. 20: ring r 1.5 (its ink keeps a full stroke clear of the frame and the
 * ridge). 16: a filled disc r 1.75, since a ring that small closes up into a blob.
 */
export const SUN = { c: [8.5, 8.5] as Vec, r: 2 } as const;
const sunR = (k: number): number => (k > 2 ? 1.75 : k > 1.6 ? 1.5 : SUN.r);

/**
 * Ridge: one soft mountain, peak right of centre (reach 3.5), the long slope falling to the left edge,
 * the short one to the right edge. Authored past the frame and clipped to it, so its ends land exactly
 * on the frame's centreline wherever the corners curve.
 */
export const RIDGE: readonly (readonly [number, number] | readonly [number, number, number])[] = [
  [1, 19.85],
  [15.5, 10, 3.5],
  [23, 17.5],
];

type Point = readonly [number, number];
/** Inside test against a closed centreline, by ray casting over its samples. */
export function insideOf(sp: Subpath): (q: Vec) => boolean {
  const pts: Point[] = sp.segments.flatMap((s) => G.segSamples(s, 24).slice(0, -1));
  return (q) => {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i]!;
      const b = pts[j]!;
      if (a[1] > q[1] !== b[1] > q[1] && q[0] < ((b[0] - a[0]) * (q[1] - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  };
}

/** `el` with every stretch where `drop(q)` holds removed, as a path (empty pieces vanish). */
export function trim(ctx: Ctx, el: Element, drop: (q: Vec) => boolean, opts: { knock?: boolean } = {}): Element[] {
  const sps = elementGeometry(el, ctx.grid).flatMap((sp) => {
    const iv = G.insideIntervals(sp, drop);
    return iv.length ? G.removeIntervals(sp, iv) : [sp];
  });
  const kept = sps.filter((sp) => G.subpathLength(sp) > 0.05);
  return kept.length ? [path(G.subpathsToD(kept), opts.knock ? { knock: true } : {})] : [];
}

/** The frame element (centreline), `fill` for the solid. */
export const frameRect = ({ p, s, r }: Ctx, fill = true): Element =>
  roundedRect(...p(FRAME.x, FRAME.y), s(FRAME.size), s(FRAME.size), r.outer, fill ? { fill: true } : {});

/** The frame's closed centreline. */
export const frameGeometry = (ctx: Ctx): Subpath => elementGeometry(frameRect(ctx), ctx.grid)[0]!;

/** The ridge clipped to the inside of `outline` (default: the frame). Knocked out in the solid. */
export function ridge(ctx: Ctx, outline: Subpath = frameGeometry(ctx)): Element[] {
  const { p, s } = ctx;
  const inside = insideOf(outline);
  const raw = polyline(RIDGE.map(([x, y, r]) => (r ? ([...p(x, y), s(r)] as const) : p(x, y))));
  return trim(ctx, raw, (q) => !inside(q), { knock: true });
}

/** The sun at this size: a ring (outline) or a cut disc (solid); a disc at 16px. */
export function sun(ctx: Ctx, c: Vec = SUN.c): Element {
  const { p, s, stroke, solid, hw } = ctx;
  const k = stroke / s(1);
  const r = s(sunR(k));
  if (k > 2) return solid ? circle(p(...c), r, { hole: true }) : dot(p(...c), r);
  return solid ? circle(p(...c), r + hw, { hole: true }) : circle(p(...c), r);
}

/** The picture as image and every image-* variant draw it: frame, ridge, sun. */
export function imageParts(ctx: Ctx) {
  return {
    frame: part([frameRect(ctx)]),
    ridge: part(ridge(ctx)),
    sun: part([sun(ctx)]),
  };
}

/**
 * Solid frame with every stretch where `drop(q)` holds removed: each remaining piece of the frame
 * closes with a straight line and fills (for cuts with straight edges, such as the off slash).
 */
export function splitFill(ctx: Ctx, drop: (q: Vec) => boolean): Element[] {
  const sp = frameGeometry(ctx);
  return G.removeIntervals(sp, G.insideIntervals(sp, drop)).map((piece) => path(`${G.subpathToD(piece)}Z`, { fill: true }));
}

/** Modifier glyphs sit at the rulebook badge (centre 18 18, radius 3 UI units). */
export const badgeCentre = (ctx: Ctx): Vec => ctx.grid.badge.center as Vec;

/**
 * Radius (grid units, centreline) of the round bite the picture loses around a modifier: the glyph's
 * reach `reach` (UI units, default the badge radius), its half stroke, the badge gap, and the base's
 * half stroke. Taken as a disc, so outline and solid share one silhouette.
 */
export const biteRadius = (ctx: Ctx, reach?: number): number =>
  (reach === undefined ? ctx.grid.badge.radius : ctx.s(reach)) + ctx.stroke + ctx.grid.badge.gap;

/**
 * The picture with a round bite (centre `c`, centreline radius `R`, grid units) taken out for a
 * modifier. Outline: frame, ridge and sun are trimmed. Solid: the frame closes along the bite with a
 * concave arc, so the fill keeps the same silhouette; the ridge stays a knock, the sun a hole.
 */
export function bitten(ctx: Ctx, c: Vec, R: number) {
  const near = (q: Vec): boolean => G.dist(q, c) < R;
  const sunEl = sun(ctx);
  const sunParts = G.dist(c, ctx.p(...SUN.c)) > R + ctx.s(SUN.r + 1) + ctx.stroke ? [sunEl] : [];
  const ridgeEls = ridge(ctx).flatMap((el) => trim(ctx, el, near, { knock: true }));
  if (!ctx.solid) {
    return {
      frame: part(trim(ctx, frameRect(ctx, false), near)),
      ridge: part(ridgeEls),
      ...(sunParts.length ? { sun: part(sunParts) } : {}),
    };
  }
  const [open] = G.removeIntervals(frameGeometry(ctx), G.insideIntervals(frameGeometry(ctx), near));
  const a = G.subpathStart(open!);
  const b = G.subpathEnd(open!);
  const sweep = G.cross(G.sub(b, c), G.sub(a, c)) > 0 ? 1 : 0;
  const f = G.fmt;
  const d = `${G.subpathToD(open!)}A${f(R)} ${f(R)} 0 0 ${sweep} ${f(a[0])} ${f(a[1])}Z`;
  return {
    frame: part([path(d, { fill: true })]),
    ridge: part(ridgeEls),
    ...(sunParts.length ? { sun: part(sunParts) } : {}),
  };
}

/**
 * Picture: the 18×18 squircle frame of `square-check`, a soft mountain whose peak sits right of
 * centre (reach 3.5) with its long slope running down to the left edge, and a sun top left. Ridge ends
 * are clipped to the frame centreline. Solid: filled frame, ridge cut out, sun cut as a disc.
 */
export default defineIcon({
  id: 'image',
  tier: 'standard',
  tags: ['photo', 'picture', 'gallery', 'media', 'landscape', 'thumbnail'],
  category: 'media',
  solid: true,
  parts: (ctx) => imageParts(ctx),
});
