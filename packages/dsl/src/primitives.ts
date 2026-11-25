import { modifiers, type ModifierName } from '@castalia/rulebook';
import type {
  ArcElement,
  BadgeElement,
  CircleElement,
  DotElement,
  Element,
  ElementInput,
  ElementOptions,
  LineElement,
  PathElement,
  ShapeElement,
  Vertex,
  VertexInput,
} from './elements.js';
import { rotateSubpath, scaleSubpath, subpathsToD, type Vec } from './geometry.js';
import { parsePath } from './path-parser.js';

const toVertex = (v: VertexInput): Vertex => ({ x: v[0], y: v[1], r: v[2] ?? 0 });

/** Straight stroke from a to b. */
export function line(a: Vec, b: Vec, options: ElementOptions = {}): LineElement {
  return { kind: 'line', a, b, options };
}

/** Open polyline. Vertices may carry a corner radius: `[x, y, r]`. */
export function polyline(points: readonly VertexInput[], options: ElementOptions = {}): ShapeElement {
  if (points.length < 2) throw new Error('polyline: needs at least 2 points');
  return { kind: 'shape', vertices: points.map(toVertex), closed: false, options };
}

/** Closed polygon. Vertices may carry a corner radius: `[x, y, r]`. */
export function polygon(points: readonly VertexInput[], options: ElementOptions = {}): ShapeElement {
  if (points.length < 3) throw new Error('polygon: needs at least 3 points');
  return { kind: 'shape', vertices: points.map(toVertex), closed: true, options };
}

/** Per-corner radii, clockwise from top-left: [tl, tr, br, bl]. */
export type Corners = readonly [number, number, number, number];

/** Rounded rectangle. `r` is one radius or per-corner `[tl, tr, br, bl]`. */
export function roundedRect(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | Corners = 0,
  options: ElementOptions = {},
): ShapeElement {
  const [tl, tr, br, bl] = typeof r === 'number' ? [r, r, r, r] : r;
  return polygon(
    [
      [x, y, tl],
      [x + w, y, tr],
      [x + w, y + h, br],
      [x, y + h, bl],
    ],
    options,
  );
}

/** Circular arc. Angles in degrees, 0 = east, positive = clockwise on screen. */
export function arc(c: Vec, r: number, start: number, end: number, options: ElementOptions = {}): ArcElement {
  return { kind: 'arc', c, r, start, end, options };
}

export function circle(c: Vec, r: number, options: ElementOptions = {}): CircleElement {
  return { kind: 'circle', c, r, options };
}

/** Escape hatch: raw SVG path data (M L H V C S Q T A Z; circular arcs only). */
export function path(d: string, options: ElementOptions = {}): PathElement {
  return { kind: 'path', d, options };
}

/** Filled dot accent (status indicators, solid/active states). */
export function dot(c: Vec, r?: number, options: ElementOptions = {}): DotElement {
  return r === undefined ? { kind: 'dot', c, options } : { kind: 'dot', c, r, options };
}

export interface LensOptions extends ElementOptions {
  /** Handle length along the axis, measured from the rim. Default = r. */
  readonly handle?: number;
  /** Handle angle in degrees (0 = east, clockwise). Default 45 (bottom-right). */
  readonly angle?: number;
}

/**
 * Magnifier lens: an overshooting circle plus a handle leaving the rim at `angle`.
 */
export function lens(c: Vec, r: number, opts: LensOptions = {}): readonly [CircleElement, LineElement] {
  const { handle = r, angle = 45, ...options } = opts;
  const a = (angle * Math.PI) / 180;
  const dir: Vec = [Math.cos(a), Math.sin(a)];
  const from: Vec = [c[0] + dir[0] * r, c[1] + dir[1] * r];
  const to: Vec = [c[0] + dir[0] * (r + handle), c[1] + dir[1] * (r + handle)];
  return [circle(c, r, { overshoot: true, ...options }), line(from, to, { ...options, overshoot: false })];
}

/**
 * Modifier badge from the closed vocabulary, drawn at the rulebook badge position
 * (bottom-right; `off` is a full diagonal slash). The compiler knocks the base out around it.
 */
export function badge(modifier: ModifierName): BadgeElement {
  if (!(modifiers as readonly string[]).includes(modifier)) throw new Error(`badge: unknown modifier "${modifier}"`);
  return { kind: 'badge', modifier, options: {} };
}

/** Mark elements as hairline details (Display size, rich tier only). */
export function hairline<T extends Element>(el: T): T;
export function hairline(...els: readonly ElementInput[]): Element[];
export function hairline(...els: readonly ElementInput[]): Element | Element[] {
  const flat = flatten(els).map((el) => ({ ...el, options: { ...el.options, weight: 'hairline' as const } }));
  return els.length === 1 && !Array.isArray(els[0]) && flat[0] ? flat[0] : flat;
}

export function flatten(input: ElementInput | readonly ElementInput[]): Element[] {
  if (!Array.isArray(input)) return [input as Element];
  return (input as readonly ElementInput[]).flatMap((x) => flatten(x));
}

/**
 * Path data authored in UI units, rotated by `rotate` degrees (clockwise on screen) about `about`,
 * then scaled by `scale` about the origin (pass `ctx.s(1)` so the 48 drawing doubles it).
 */
export function transformPath(
  d: string,
  opts: { readonly scale?: number; readonly rotate?: number; readonly about?: Vec } = {},
): string {
  const { scale = 1, rotate = 0, about = [12, 12] } = opts;
  const rad = (rotate * Math.PI) / 180;
  return subpathsToD(parsePath(d).map((sp) => scaleSubpath(rotate ? rotateSubpath(sp, rad, about) : sp, scale)));
}

/**
 * A closed smooth curve through `points` (Catmull-Rom, written as cubics). For soft polar forms
 * sampled from a formula, such as the gear and the alert trigon.
 */
export function smoothClosed(points: readonly Vec[], options: ElementOptions = {}): PathElement {
  const n = points.length;
  if (n < 3) throw new Error('smoothClosed: needs at least 3 points');
  const P = (i: number): Vec => points[((i % n) + n) % n]!;
  const f = (v: number): string => String(Math.round(v * 1000) / 1000);
  const q = (p: Vec): string => `${f(p[0])} ${f(p[1])}`;
  let d = `M${q(P(0))}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    const c1: Vec = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const c2: Vec = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += `C${q(c1)} ${q(c2)} ${q(c)}`;
  }
  return path(`${d}Z`, options);
}

/** Points on a polar curve `r(θ)` about `c`, θ = 0 pointing up and turning clockwise. */
export function polarPoints(c: Vec, r: (theta: number) => number, samples: number): Vec[] {
  return Array.from({ length: samples }, (_, i) => {
    const t = (2 * Math.PI * i) / samples;
    return [c[0] + r(t) * Math.sin(t), c[1] - r(t) * Math.cos(t)] as Vec;
  });
}
