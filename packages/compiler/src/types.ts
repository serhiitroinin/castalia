import type { GridTokens, PixelSize, Size, Tier } from '@castalia/rulebook';
import type { Element, ResolvedIcon, Subpath, Variant, Vec } from '@castalia/dsl';
import type { MotionSpec } from '@castalia/motion';

/** An element on its way through the geometry passes. */
export interface WorkElement {
  readonly part: string;
  /** The (possibly pass-rewritten) DSL element this came from. */
  readonly source: Element;
  /** `base` = construction; `badge` = modifier glyph (never cut by knockouts). */
  readonly role: 'base' | 'badge';
  readonly strokeWidth: number;
  geometry: Subpath[];
  filled: boolean;
  /** Even-odd holes merged in by the solid pass. */
  holes: Subpath[];
  /** True if the badge knockout cut this element. */
  cut: boolean;
  /** Solid variant: cut out of the filled shapes (drawn into the knockout mask, not as ink). */
  knock: boolean;
}

/** Context every pass receives. */
export interface PassContext {
  readonly icon: ResolvedIcon;
  readonly grid: GridTokens;
}

export interface OpticalPass {
  readonly name: string;
  spec?(icon: ResolvedIcon, ctx: PassContext): ResolvedIcon;
  geometry?(els: WorkElement[], ctx: PassContext): void;
}

export interface CompileOptions {
  readonly size?: Size;
  readonly variant?: Variant;
  /**
   * UI pixel size to draw for: its stroke, its details (`min`) and its pixel snapping.
   * Default 24 at UI size. Ignored at Display size.
   */
  readonly px?: PixelSize;
  /** Snap to the pixel grid of `px`. Default true. */
  readonly snap?: boolean;
}

export interface CompiledElement {
  readonly part: string;
  readonly kind: Element['kind'];
  readonly role: 'base' | 'badge';
  readonly strokeWidth: number;
  readonly filled: boolean;
  readonly subpaths: readonly Subpath[];
  readonly holes: readonly Subpath[];
  /** Solid knockout: drawn into the mask that cuts the filled shapes, not as ink. */
  readonly knock: boolean;
  readonly source: Element;
}

export interface CompiledPart {
  readonly name: string;
  readonly origin: Vec;
  /** Total stroke length of the part in grid units. */
  readonly pathLength: number;
  readonly elements: readonly CompiledElement[];
}

export interface CompiledIcon {
  readonly id: string;
  readonly tier: Tier;
  readonly size: Size;
  readonly variant: Variant;
  /** UI pixel size this drawing is for; null at Display size. */
  readonly px: PixelSize | null;
  readonly grid: GridTokens;
  readonly svg: string;
  readonly parts: readonly CompiledPart[];
  /** The construction after spec-level passes (what the linter checks radii against). */
  readonly resolved: ResolvedIcon;
  readonly motion: MotionSpec | null;
}
