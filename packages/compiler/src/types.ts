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
  /** Open-form signature carried by this element (set by the signature pass). */
  mark?: ElementMark;
}

/**
 * The squared terminal or mitred joint drawn over an element. Emitted as one extra `<path>` right
 * after the element: a short stub with a square cap (terminal) or a mitre join (joint). The stub
 * overlays the round cap/join, so the element's own geometry, length and caps stay unchanged.
 */
export interface ElementMark {
  /**
   * `slant` (chamfer character): the element's last stroke length is trimmed off and `stub` redraws
   * it as a square-capped stroke, clipped by `clip` (a half-plane whose edge is the 45° end face).
   */
  readonly kind: 'terminal' | 'joint' | 'slant';
  /** Centreline point of the terminal or joint. */
  readonly at: Vec;
  readonly stub: Subpath;
  /** `slant` only: closed clip region (user space) that cuts the stub's square cap at 45°. */
  readonly clip?: Subpath;
  /** Ink points beyond the half-stroke envelope (square-cap corners, mitre tip) for the live-area lint. */
  readonly tips: readonly Vec[];
}

/** Where an icon's one signature feature is, and why. */
export interface SignatureMark {
  /**
   * `corner`: a sharpened container corner. `feature` / `opening`: a container feature holds the corner.
   * `terminal` / `joint`: the open-form rule squared a stroke end or mitred a joint.
   */
  readonly kind: 'corner' | 'feature' | 'opening' | 'terminal' | 'joint';
  readonly part: string;
  readonly at: Vec;
  /** `auto` = the picker's choice; `override` = a `signature: 'here'` marker decided it. */
  readonly source: 'auto' | 'override';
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
  /** Token override for this pass (comparison targets such as the `tight` character). */
  grid?(grid: GridTokens): GridTokens;
  /** Spec-level rewrite (radii, joins) before geometry is built. */
  spec?(icon: ResolvedIcon, ctx: PassContext): ResolvedIcon;
  /** Geometry-level rewrite (cuts) after direction normalisation. */
  geometry?(els: WorkElement[], ctx: PassContext): ChosenGap | null;
  /** Last geometry step (after knockouts): mark the icon's one signature feature. */
  mark?(els: WorkElement[], ctx: PassContext): SignatureMark | null;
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
  /** Open-form signature stub drawn over this element. */
  readonly signature?: ElementMark;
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
  /** The icon's signature feature; null when it has none (control variant, opt-out, nothing to mark). */
  readonly mark: SignatureMark | null;
  readonly motion: MotionSpec | null;
}
