import type { ModifierName } from '@castalia/rulebook';
import type { Vec } from './geometry.js';

export type Weight = 'main' | 'hairline';

/**
 * A candidate site for the breathing-gap signature (`gaps` / `hybrid`).
 * - `break`: a gap centred on `at` in a continuous stroke.
 * - `meet`: this stroke ends on another stroke at `at`; the end nearest `at` is pulled back.
 * - `cross`: this stroke passes under another at `at`; a gap opens on both sides.
 */
export interface GapSite {
  readonly at: Vec;
  readonly mode: 'break' | 'meet' | 'cross';
  /** Higher wins when the compiler picks one site per icon. Default 0. */
  readonly priority?: number;
}

export interface ElementOptions {
  /** Stroke weight. `hairline` is Display / rich tier only — use `hairline()`. */
  readonly weight?: Weight;
  /** Filled in the solid variant (closed shapes only). Ignored in outline. */
  readonly fill?: boolean;
  /** In the solid variant, cut out of the preceding filled shape (even-odd). */
  readonly hole?: boolean;
  /** Candidate site for the breathing-gap signature. */
  readonly gap?: GapSite;
  /** Optical overshoot: grow circles/arcs slightly so they read as large as flat shapes. */
  readonly overshoot?: boolean;
  /** `auto` (default) normalises direction: open strokes start top-most then left-most, closed run clockwise. */
  readonly direction?: 'auto' | 'as-authored';
  /**
   * Open-form signature override (icons without a container). `here`: the signature must land on
   * this element (its own top-right terminal or joint, even one that touches another stroke).
   * A point (grid coordinates, e.g. `p(19.5, 11.25)`): the signature lands on this element's terminal
   * or joint nearest that point, such as an arrowhead tip.
   * `none`: never put the signature on this element.
   */
  readonly signature?: SignatureMarker;
}

/** Construction override for the open-form signature. */
export type SignatureMarker = 'here' | 'none' | Vec;

/** A polygon vertex with an optional corner radius. */
export interface Vertex {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** `[x, y]` or `[x, y, radius]`. */
export type VertexInput = readonly [number, number] | readonly [number, number, number];

interface Base {
  readonly options: ElementOptions;
}

export interface LineElement extends Base {
  readonly kind: 'line';
  readonly a: Vec;
  readonly b: Vec;
}

/** Polylines, polygons, rounded rects and containers. */
export interface ShapeElement extends Base {
  readonly kind: 'shape';
  readonly vertices: readonly Vertex[];
  readonly closed: boolean;
  /** Containers take the `corner` signature. */
  readonly container: boolean;
  /** Vertex indices the signature pass must leave alone. */
  readonly keep: readonly number[];
  /** Vertices that end with a mitred (sharp) join. Set by the corner signature. */
  readonly miter: readonly number[];
}

export interface ArcElement extends Base {
  readonly kind: 'arc';
  readonly c: Vec;
  readonly r: number;
  /** Degrees; 0 = +x (east), positive = clockwise on screen. */
  readonly start: number;
  readonly end: number;
}

export interface CircleElement extends Base {
  readonly kind: 'circle';
  readonly c: Vec;
  readonly r: number;
}

export interface PathElement extends Base {
  readonly kind: 'path';
  readonly d: string;
}

export interface DotElement extends Base {
  readonly kind: 'dot';
  readonly c: Vec;
  /** Undefined = rulebook dot radius for the active size. */
  readonly r?: number;
}

export interface BadgeElement extends Base {
  readonly kind: 'badge';
  readonly modifier: ModifierName;
}

export type Element =
  | LineElement
  | ShapeElement
  | ArcElement
  | CircleElement
  | PathElement
  | DotElement
  | BadgeElement;

export type ElementKind = Element['kind'];

/** Nested arrays are flattened; `lens()` returns two elements. */
export type ElementInput = Element | readonly ElementInput[];
