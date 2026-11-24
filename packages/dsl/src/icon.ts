import {
  grids,
  hairlineAllowed,
  type GridTokens,
  type RadiusScale,
  type Size,
  type Tier,
} from '@castalia/rulebook';
import type { MotionInput } from '@castalia/motion';
import type { Element, ElementInput } from './elements.js';
import type { Vec } from './geometry.js';
import { flatten } from './primitives.js';

export type Variant = 'outline' | 'solid';

/** What a construction receives. Everything is in grid units of the active size. */
export interface Ctx {
  readonly size: Size;
  readonly variant: Variant;
  readonly tier: Tier;
  readonly grid: GridTokens;
  /** True at Display size — add hairline / extra detail here (rich tier). */
  readonly display: boolean;
  /** True when building the solid variant. */
  readonly solid: boolean;
  /** UI units → active grid units (×1 UI, ×2 Display). */
  s(n: number): number;
  /** Point in UI units → active grid. */
  p(x: number, y: number): Vec;
  /** Radius scale for the active size. */
  readonly r: RadiusScale;
  readonly stroke: number;
  /** Half the main stroke: offset from a keyline (ink) to the centreline. */
  readonly hw: number;
  readonly center: Vec;
}

export interface PartInput {
  readonly origin?: Vec;
  /** `none`: no element of this part may carry the open-form signature. */
  readonly signature?: 'none';
  readonly elements: readonly ElementInput[];
}

/** Parts in drawing order. Keys are part names (kebab-case). */
export type PartsInput = Readonly<Record<string, ElementInput | PartInput>>;

export interface IconDefinition {
  /** kebab-case, object-first, closed modifier vocabulary, no digits. */
  readonly id: string;
  readonly tier: Tier;
  /**
   * An abstract mark with no object behind it (x, plus, minus, check, chevrons, bare arrows, menu, dots,
   * play, pause). Glyphs are judged on the lean-glyph rule: signature and distinctiveness do not count.
   * Simple objects (bookmark, heart, folder) are not glyphs, even at the lean tier.
   */
  readonly glyph?: boolean;
  readonly tags?: readonly string[];
  readonly category?: string;
  /** This icon has a UI solid variant (constructions branch on `ctx.solid` or use `fill`/`hole`). */
  readonly solid?: boolean;
  readonly parts: (ctx: Ctx) => PartsInput;
  readonly motion?: MotionInput;
}

export interface Icon extends IconDefinition {
  readonly __castalia: 'icon';
}

const ID_RE = /^[a-z]+(-[a-z]+)*$/;
const PART_RE = /^[a-z]+(-[a-z]+)*$/;

/** Define an icon construction. Validates the id shape early; full naming rules live in the linter. */
export function defineIcon(def: IconDefinition): Icon {
  if (!ID_RE.test(def.id)) throw new Error(`defineIcon: id "${def.id}" must be kebab-case letters only`);
  return Object.freeze({ ...def, __castalia: 'icon' as const });
}

/** Group elements into a named part with an animation origin (pivot). */
export function part(
  elements: ElementInput | readonly ElementInput[],
  opts: { readonly origin?: Vec; readonly signature?: 'none' } = {},
): PartInput {
  const els = Array.isArray(elements) ? (elements as readonly ElementInput[]) : [elements as ElementInput];
  return {
    ...(opts.origin ? { origin: opts.origin } : {}),
    ...(opts.signature ? { signature: opts.signature } : {}),
    elements: els,
  };
}

export function createCtx(size: Size, variant: Variant, tier: Tier, grid: GridTokens = grids[size]): Ctx {
  const k = grid.scale;
  return {
    size,
    variant,
    tier,
    grid,
    display: size === 'display',
    solid: variant === 'solid',
    s: (n) => n * k,
    p: (x, y) => [x * k, y * k],
    r: grid.radii,
    stroke: grid.stroke,
    hw: grid.stroke / 2,
    center: [grid.viewBox / 2, grid.viewBox / 2],
  };
}

export interface ResolvedPart {
  readonly name: string;
  readonly origin: Vec | undefined;
  /** `none`: the part opted out of the open-form signature. */
  readonly signature?: 'none';
  readonly elements: readonly Element[];
}

export interface ResolvedIcon {
  readonly id: string;
  readonly tier: Tier;
  readonly size: Size;
  readonly variant: Variant;
  readonly grid: GridTokens;
  readonly parts: readonly ResolvedPart[];
  readonly motion: MotionInput | undefined;
}

const isPartInput = (x: ElementInput | PartInput): x is PartInput =>
  !Array.isArray(x) && typeof x === 'object' && x !== null && 'elements' in x && !('kind' in x);

/** Run a construction for one size/variant and validate structural rules. */
export function resolveIcon(
  icon: IconDefinition,
  size: Size,
  variant: Variant = 'outline',
  /** Token override (comparison targets such as the `tight` character); defaults to the rulebook grid. */
  grid: GridTokens = grids[size],
): ResolvedIcon {
  if (variant === 'solid' && !icon.solid) throw new Error(`${icon.id}: no solid variant defined`);
  const ctx = createCtx(size, variant, icon.tier, grid);
  const input = icon.parts(ctx);
  const parts: ResolvedPart[] = [];
  let badges = 0;
  for (const [name, value] of Object.entries(input)) {
    if (!PART_RE.test(name)) throw new Error(`${icon.id}: part name "${name}" must be kebab-case letters`);
    const p: PartInput = isPartInput(value) ? value : { elements: [value] };
    const elements = flatten(p.elements as readonly ElementInput[]);
    if (elements.length === 0) throw new Error(`${icon.id}: part "${name}" is empty`);
    for (const el of elements) {
      if (el.options.weight === 'hairline' && !hairlineAllowed(size, icon.tier)) {
        throw new Error(`${icon.id}: hairline in part "${name}" — hairlines are Display + rich tier only`);
      }
      if (el.kind === 'badge') badges++;
    }
    parts.push({ name, origin: p.origin, ...(p.signature ? { signature: p.signature } : {}), elements });
  }
  if (parts.length === 0) throw new Error(`${icon.id}: construction returned no parts`);
  if (badges > 1) throw new Error(`${icon.id}: at most one modifier badge per icon`);
  return { id: icon.id, tier: icon.tier, size, variant, grid, parts, motion: icon.motion };
}
