import { character, type GridTokens, type SignatureCorner, type SignatureVariant } from '@castalia/rulebook';
import { geometry as G, type Element, type GapSite, type ResolvedIcon, type ShapeElement, type Vec } from '@castalia/dsl';
import { hasContainer, markOpenForm, type MarkOptions } from './open.js';
import type { ChosenGap, PassContext, SignatureMark, SignaturePass, WorkElement } from './types.js';

// ---------------------------------------------------------------------------
// corner — containers: one corner sharp (mitred), other corners at the signature radius.
// ---------------------------------------------------------------------------

/** How far a vertex sits toward a corner: bottom-left = max (y − x), top-right = max (x − y). */
const cornerScore: Record<SignatureCorner, (v: { x: number; y: number }) => number> = {
  bl: (v) => v.y - v.x,
  tr: (v) => v.x - v.y,
};

/**
 * What occupies a container's signature corner.
 * - `vertex`: an ordinary corner, which the signature sharpens.
 * - `feature`: a `keep` vertex (dog-ear, chat tail, folder tab, roof apex). The feature wins:
 *   nothing is sharpened, because the position is the signature and it is already taken.
 * - `opening`: the end of an open container (a bin's rim). Nothing to sharpen.
 */
export interface CornerOccupant {
  readonly kind: 'vertex' | 'feature' | 'opening';
  readonly index: number;
}

export function cornerOccupant(shape: ShapeElement, corner: SignatureCorner = 'bl'): CornerOccupant | null {
  const score = cornerScore[corner];
  let best: CornerOccupant | null = null;
  let bestScore = -Infinity;
  const n = shape.vertices.length;
  for (let i = 0; i < n; i++) {
    const sc = score(shape.vertices[i]!);
    if (sc <= bestScore + 1e-9) continue;
    bestScore = sc;
    const endpoint = !shape.closed && (i === 0 || i === n - 1);
    best = { kind: endpoint ? 'opening' : shape.keep.includes(i) ? 'feature' : 'vertex', index: i };
  }
  return best;
}

/** Index of the vertex the corner signature sharpens, or null when a feature or opening holds the corner. */
export function signatureVertex(shape: ShapeElement, corner: SignatureCorner = 'bl'): number | null {
  const o = cornerOccupant(shape, corner);
  return o && o.kind === 'vertex' ? o.index : null;
}

function sharpenContainer(shape: ShapeElement, radius: number, corner: SignatureCorner): ShapeElement {
  const target = signatureVertex(shape, corner);
  const n = shape.vertices.length;
  const vertices = shape.vertices.map((v, i) => {
    const endpoint = !shape.closed && (i === 0 || i === n - 1);
    if (endpoint || shape.keep.includes(i)) return v;
    return { ...v, r: i === target ? 0 : radius };
  });
  return { ...shape, vertices, miter: target === null ? [] : [target] };
}

function mapElements(icon: ResolvedIcon, fn: (el: Element) => Element): ResolvedIcon {
  return { ...icon, parts: icon.parts.map((p) => ({ ...p, elements: p.elements.map(fn) })) };
}

const cornerSpec =
  (corner: SignatureCorner) =>
  (icon: ResolvedIcon, ctx: PassContext): ResolvedIcon =>
    mapElements(icon, (el) =>
      el.kind === 'shape' && el.container ? sharpenContainer(el, ctx.grid.signature.cornerRadius, corner) : el,
    );

/** The container corner an icon's signature sits on (first container in construction order). */
export function containerMark(icon: ResolvedIcon, corner: SignatureCorner): SignatureMark | null {
  for (const p of icon.parts) {
    for (const el of p.elements) {
      if (el.kind !== 'shape' || !el.container) continue;
      const o = cornerOccupant(el, corner);
      if (!o) continue;
      const v = el.vertices[o.index]!;
      return { kind: o.kind === 'vertex' ? 'corner' : o.kind, part: p.name, at: [v.x, v.y], source: 'auto' };
    }
  }
  return null;
}

/** corner-tr: the container's corner, or on open forms the squared top-right terminal / mitred joint. */
const markTopRight = (els: WorkElement[], ctx: PassContext, opts: MarkOptions = {}): SignatureMark | null =>
  hasContainer(ctx.icon) ? containerMark(ctx.icon, 'tr') : markOpenForm(els, ctx, opts);

// ---------------------------------------------------------------------------
// Character bake-off: corner-tr plus one library-wide trait (rulebook `characterVariants`).
// ---------------------------------------------------------------------------

/**
 * chamfer: the signature vertex becomes two sharp vertices `cut` back along its two edges, so the
 * corner reads as a 45° cut (on a right angle) instead of a point. The cut is clamped to half of
 * either edge. A feature or opening at the corner still wins: nothing is cut.
 */
export function chamferContainer(shape: ShapeElement, radius: number, cut: number): ShapeElement {
  const target = signatureVertex(shape, 'tr');
  const base = sharpenContainer(shape, radius, 'tr');
  if (target === null) return base;
  const vs = base.vertices;
  const n = vs.length;
  const v = vs[target]!;
  const P = (i: number): Vec => [vs[i]!.x, vs[i]!.y];
  const at: Vec = [v.x, v.y];
  const prev = P((target - 1 + n) % n);
  const next = P((target + 1) % n);
  const c = Math.min(cut, G.dist(prev, at) / 2, G.dist(next, at) / 2);
  const toward = (q: Vec): Vec => G.add(at, G.mul(G.norm(G.sub(q, at)), c));
  const [ax, ay] = toward(prev);
  const [bx, by] = toward(next);
  const vertices = [...vs.slice(0, target), { x: ax, y: ay, r: 0 }, { x: bx, y: by, r: 0 }, ...vs.slice(target + 1)];
  return {
    ...base,
    vertices,
    keep: base.keep.map((k) => (k > target ? k + 1 : k)),
    miter: [target, target + 1],
  };
}

/**
 * leaf: corner-tr plus the container's bottom-left corner (the vertex furthest toward the
 * bottom-left, max (y − x)) on `outer × character.leaf`. A feature or opening there is left alone.
 */
export function leafContainer(shape: ShapeElement, radius: number, leafRadius: number): ShapeElement {
  return leafCorner(sharpenContainer(shape, radius, 'tr'), leafRadius);
}

/**
 * Put the bottom-left-most vertex of an already-signed container on `leafRadius`. The occupant is
 * found on `shape` as given, so it follows any vertex an earlier rewrite inserted (the chamfer); a
 * feature, an opening or a mitred vertex there is left alone.
 */
function leafCorner(shape: ShapeElement, leafRadius: number): ShapeElement {
  const bl = cornerOccupant(shape, 'bl');
  if (!bl || bl.kind !== 'vertex' || shape.miter.includes(bl.index)) return shape;
  return { ...shape, vertices: shape.vertices.map((v, i) => (i === bl.index ? { ...v, r: leafRadius } : v)) };
}

/**
 * chamfer + leaf (the locked house character): the top-right signature corner chamfered at 45°,
 * then the bottom-left corner on the leaf radius, picked after the chamfer's vertex insert.
 */
export function chamferLeafContainer(shape: ShapeElement, radius: number, cut: number, leafRadius: number): ShapeElement {
  return leafCorner(chamferContainer(shape, radius, cut), leafRadius);
}

const containerSpec =
  (rewrite: (shape: ShapeElement, ctx: PassContext) => ShapeElement) =>
  (icon: ResolvedIcon, ctx: PassContext): ResolvedIcon =>
    mapElements(icon, (el) => (el.kind === 'shape' && el.container ? rewrite(el, ctx) : el));

/** tight: container radii (outer, inner, and the signature corner radius) × character.tight. */
export function tightGrid(grid: GridTokens): GridTokens {
  const k = character.tight;
  return {
    ...grid,
    radii: { ...grid.radii, outer: grid.radii.outer * k, inner: grid.radii.inner * k },
    signature: { ...grid.signature, cornerRadius: grid.signature.cornerRadius * k },
  };
}

/** Terminal points of each element before a gap pass cut it (so a gap's cut end is never marked). */
const ends = new WeakMap<WorkElement, Vec[]>();

const recordEnds = (els: readonly WorkElement[]): void => {
  for (const el of els) ends.set(el, el.geometry.flatMap((sp) => (sp.closed || !sp.segments.length ? [] : [G.subpathStart(sp), G.subpathEnd(sp)])));
};

// ---------------------------------------------------------------------------
// gaps — exactly one rule-picked breathing gap per icon at a construction-marked site.
// ---------------------------------------------------------------------------

/** Arc-length intervals to remove for a gap site on a subpath. */
export function gapIntervals(
  sp: G.Subpath,
  site: GapSite,
  gap: number,
  strokeWidth: number,
): [number, number][] {
  const { d } = G.nearestOnSubpath(sp, site.at);
  const total = G.subpathLength(sp);
  switch (site.mode) {
    case 'break':
      return [[d - (gap + strokeWidth) / 2, d + (gap + strokeWidth) / 2]];
    case 'cross':
      return [[d - (gap + strokeWidth), d + (gap + strokeWidth)]];
    case 'meet':
      return d < total / 2 ? [[-1, d + gap + strokeWidth]] : [[d - gap - strokeWidth, total + 1]];
  }
}

/** Candidates in pick order: highest priority first, ties keep construction order. */
export function gapCandidates(
  els: readonly WorkElement[],
  filter: (el: WorkElement, site: GapSite) => boolean,
): { el: WorkElement; site: GapSite }[] {
  const out: { el: WorkElement; site: GapSite }[] = [];
  for (const el of els) {
    const site = el.source.options.gap;
    if (site && el.role === 'base' && !el.filled && filter(el, site)) out.push({ el, site });
  }
  // Array.prototype.sort is stable.
  return out.sort((a, b) => (b.site.priority ?? 0) - (a.site.priority ?? 0));
}

/** Cut the first viable candidate. A gap may never swallow half of a stroke; such sites are skipped. */
function applyGap(els: WorkElement[], ctx: PassContext, filter: (el: WorkElement, site: GapSite) => boolean): ChosenGap | null {
  for (const { el, site } of gapCandidates(els, filter)) {
    // Cut only the subpath nearest to the site.
    let bestIdx = 0;
    let bestDist = Infinity;
    el.geometry.forEach((sp, i) => {
      const { distance } = G.nearestOnSubpath(sp, site.at);
      if (distance < bestDist) {
        bestDist = distance;
        bestIdx = i;
      }
    });
    const sp = el.geometry[bestIdx];
    if (!sp) continue;
    const pieces = G.removeIntervals(sp, gapIntervals(sp, site, ctx.grid.signature.gap, el.strokeWidth));
    const kept = pieces.reduce((a, p) => a + G.subpathLength(p), 0);
    if (kept < G.subpathLength(sp) * 0.5) continue;
    el.geometry = [...el.geometry.slice(0, bestIdx), ...pieces, ...el.geometry.slice(bestIdx + 1)];
    el.cut = true;
    return { part: el.part, site };
  }
  return null;
}

const isContainer = (el: WorkElement): boolean => el.source.kind === 'shape' && el.source.container;

// ---------------------------------------------------------------------------
// Registry
// ---------------------------------------------------------------------------

const hybridGap = (el: WorkElement, site: GapSite): boolean => site.mode !== 'break' && !isContainer(el);

export const signaturePasses: Record<SignatureVariant, SignaturePass> = {
  control: { name: 'control', description: 'No signature (control).' },
  corner: {
    name: 'corner',
    description: 'Containers: bottom-left corner sharp with a mitre join; other corners at the signature radius.',
    spec: cornerSpec('bl'),
  },
  'corner-tr': {
    name: 'corner-tr',
    description:
      'Containers: top-right corner sharp with a mitre join; other corners at the signature radius. ' +
      'Open forms: the stroke terminal or joint furthest to the top-right is squared (square cap / mitre).',
    spec: cornerSpec('tr'),
    mark: markTopRight,
  },
  gaps: {
    name: 'gaps',
    description: 'One rule-picked breathing gap per icon at a construction-marked site.',
    geometry: (els, ctx) => applyGap(els, ctx, () => true),
  },
  hybrid: {
    name: 'hybrid',
    description: 'Bottom-left corner on containers + a gap only where strokes meet or cross (never on containers).',
    spec: cornerSpec('bl'),
    geometry: (els, ctx) => applyGap(els, ctx, hybridGap),
  },
  'hybrid-tr': {
    name: 'hybrid-tr',
    description: 'Top-right corner on containers + a gap only where strokes meet or cross (never on containers).',
    spec: cornerSpec('tr'),
    geometry: (els, ctx) => applyGap(els, ctx, hybridGap),
  },
  'gaps-tr': {
    name: 'gaps-tr',
    description:
      'Character "gaps": corner-tr (containers and open forms) + a breathing gap only where strokes meet or cross. ' +
      'Same geometry as hybrid-tr, plus the open-form mark; a gap-cut end is never squared.',
    spec: cornerSpec('tr'),
    geometry: (els, ctx) => {
      recordEnds(els);
      return applyGap(els, ctx, hybridGap);
    },
    mark: (els, ctx) =>
      markTopRight(els, ctx, {
        exclude: (c) => c.kind === 'terminal' && !(ends.get(els[c.element]!) ?? []).some((e) => G.dist(e, c.at) < 1e-6),
      }),
  },
  'chamfer-tr': {
    name: 'chamfer-tr',
    description:
      'Character "chamfer": the container signature corner is a 45° chamfer (legs = radii.outer) instead of a point. ' +
      'Open forms: the top-right terminal is cut at 45°; joints stay mitred.',
    spec: containerSpec((el, ctx) => chamferContainer(el, ctx.grid.signature.cornerRadius, ctx.grid.radii.outer * character.chamfer)),
    mark: (els, ctx) => markTopRight(els, ctx, { slant: true }),
  },
  'chamfer-leaf-tr': {
    name: 'chamfer-leaf-tr',
    description:
      'Locked character "chamfer + leaf": the container top-right signature corner is a 45° chamfer (legs = radii.outer) ' +
      'and the bottom-left corner sits on radii.outer × 1.5 (a feature, opening or mitred vertex there is left alone). ' +
      'Open forms: the top-right terminal is cut at 45°; joints stay mitred.',
    spec: containerSpec((el, ctx) =>
      chamferLeafContainer(
        el,
        ctx.grid.signature.cornerRadius,
        ctx.grid.radii.outer * character.chamfer,
        ctx.grid.radii.outer * character.leaf,
      ),
    ),
    mark: (els, ctx) => markTopRight(els, ctx, { slant: true }),
  },
  'tight-tr': {
    name: 'tight-tr',
    description: 'Character "tight": corner-tr with container radii halved (outer 3 → 1.5, inner 2 → 1 at UI).',
    grid: tightGrid,
    spec: cornerSpec('tr'),
    mark: markTopRight,
  },
  'leaf-tr': {
    name: 'leaf-tr',
    description: 'Character "leaf": corner-tr plus the container bottom-left corner on radii.outer × 1.5.',
    spec: containerSpec((el, ctx) =>
      leafContainer(el, ctx.grid.signature.cornerRadius, ctx.grid.radii.outer * character.leaf),
    ),
    mark: markTopRight,
  },
};

/** Register or replace a signature pass (for experiments beyond the four bake-off variants). */
export function registerSignature(pass: SignaturePass): void {
  signaturePasses[pass.name] = pass;
}
