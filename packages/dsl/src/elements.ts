import type { ModifierName } from '@castalia/rulebook';
import type { Vec } from './geometry.js';

/** `heavy` (2× stroke) is for solid-variant emphasis only, such as the solid search handle. */
export type Weight = 'main' | 'hairline' | 'heavy';

/** UI pixel size below which a detail is dropped (it would blur into its neighbours). */
export type MinSize = 16 | 20 | 24;

export interface ElementOptions {
  /** Stroke weight. `hairline` is Display / rich tier only — use `hairline()`. */
  readonly weight?: Weight;
  /** Filled in the solid variant (closed shapes only). Ignored in outline. */
  readonly fill?: boolean;
  /** In the solid variant, cut out of the preceding filled shape (even-odd). */
  readonly hole?: boolean;
  /** In the solid variant, cut out of the filled shapes as a stroke (lines, dots, highlights inside a container). */
  readonly knock?: boolean;
  /** Smallest UI pixel size this detail ships at (16 / 20 / 24); smaller drawings drop it. Display keeps it. */
  readonly min?: MinSize;
  /** Optical overshoot: grow circles/arcs slightly so they read as large as flat shapes. */
  readonly overshoot?: boolean;
  /** `auto` (default) normalises direction: open strokes start top-most then left-most, closed run clockwise. */
  readonly direction?: 'auto' | 'as-authored';
}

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

/** Polylines, polygons and rounded rects. */
export interface ShapeElement extends Base {
  readonly kind: 'shape';
  readonly vertices: readonly Vertex[];
  readonly closed: boolean;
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
