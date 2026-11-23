import type { GridTokens, SignatureVariant, Size, Tier } from '@castalia/rulebook';
import type { Element, GapSite, ResolvedIcon, Subpath, Variant, Vec } from '@castalia/dsl';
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
  /** True if a signature or knockout pass cut this element. */
  cut: boolean;
}

/** Context every pass receives. */
export interface PassContext {
  readonly icon: ResolvedIcon;
  readonly grid: GridTokens;
  readonly signature: SignatureVariant;
}

export interface SignaturePass {
  readonly name: SignatureVariant;
  readonly description: string;
  /** Spec-level rewrite (radii, joins) before geometry is built. */
  spec?(icon: ResolvedIcon, ctx: PassContext): ResolvedIcon;
  /** Geometry-level rewrite (cuts) after direction normalisation. */
  geometry?(els: WorkElement[], ctx: PassContext): ChosenGap | null;
}

export interface OpticalPass {
  readonly name: string;
  spec?(icon: ResolvedIcon, ctx: PassContext): ResolvedIcon;
  geometry?(els: WorkElement[], ctx: PassContext): void;
}

export interface ChosenGap {
  readonly part: string;
  readonly site: GapSite;
}

export interface CompileOptions {
  readonly size?: Size;
  readonly variant?: Variant;
  readonly signature?: SignatureVariant;
}

export interface CompiledElement {
  readonly part: string;
  readonly kind: Element['kind'];
  readonly role: 'base' | 'badge';
  readonly strokeWidth: number;
  readonly filled: boolean;
  readonly miter: boolean;
  readonly subpaths: readonly Subpath[];
  readonly holes: readonly Subpath[];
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
  readonly signature: SignatureVariant;
  readonly grid: GridTokens;
  readonly svg: string;
  readonly parts: readonly CompiledPart[];
  /** The construction after spec-level passes (what the linter checks radii against). */
  readonly resolved: ResolvedIcon;
  readonly gap: ChosenGap | null;
  readonly motion: MotionSpec | null;
}
