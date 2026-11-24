import { character, ui, type GridTokens, type SignatureCorner, type SignatureVariant } from '@castalia/rulebook';
import { elementGeometry, geometry as G, type Element, type GapSite, type ResolvedIcon, type ShapeElement, type Vec } from '@castalia/dsl';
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
 * The chamfer leg for a signature vertex: the first of `legs` (longest first) that is at most
 * `fit` × the shorter of the two edges meeting there, or null when none fits (the corner then
 * stays a sharp mitred point rather than taking a sub-pixel dent).
 */
export function chamferLeg(
  edges: readonly [number, number],
  legs: readonly number[],
  fit: number,
  clear: (leg: number) => boolean = () => true,
): number | null {
  const room = Math.min(...edges) * fit;
  return legs.find((l) => l <= room + 1e-9 && clear(l)) ?? null;
}

export interface ChamferOptions {
  /** Ladder only: a leg fits when it is at most this share of both edges (default character.chamferFit). */
  readonly fit?: number;
  /**
   * Ladder only: false when the stretch of edge from the corner `from` toward `to` (the part a leg
   * removes) is touched by another stroke, so that leg would leave the stroke poking past the cut.
   */
  readonly clear?: (from: Vec, to: Vec) => boolean;
}

/**
 * chamfer: the signature vertex becomes two sharp vertices `cut` back along its two edges, so the
 * corner reads as a 45° cut (on a right angle) instead of a point. `cut` is one leg, or a ladder of
 * legs (longest first) from which `chamferLeg` picks the first that fits both edges; when none fits
 * the corner stays sharp (mitred, as corner-tr). A single `cut` is clamped to half of either edge. A
 * feature or opening at the corner still wins: nothing is cut.
 */
export function chamferContainer(
  shape: ShapeElement,
  radius: number,
  cut: number | readonly number[],
  opts: ChamferOptions = {},
): ShapeElement {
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
  const edges = [G.dist(prev, at), G.dist(next, at)] as const;
  const toward = (q: Vec, c: number): Vec => G.add(at, G.mul(G.norm(G.sub(q, at)), c));
  const clear = (l: number): boolean => !opts.clear || (opts.clear(at, toward(prev, l)) && opts.clear(at, toward(next, l)));
  const leg = typeof cut === 'number' ? cut : chamferLeg(edges, cut, opts.fit ?? character.chamferFit, clear);
  if (leg === null) return base;
  const c = Math.min(leg, edges[0] / 2, edges[1] / 2);
  const [ax, ay] = toward(prev, c);
  const [bx, by] = toward(next, c);
  const vertices = [...vs.slice(0, target), { x: ax, y: ay, r: 0 }, { x: bx, y: by, r: 0 }, ...vs.slice(target + 1)];
  return {
    ...base,
    vertices,
    keep: base.keep.map((k) => (k > target ? k + 1 : k)),
    miter: [target, target + 1],
  };
}

/**
 * Tight container radii for the tuned chamfer: kept (feature) vertices on `radii.outer` or
 * `radii.inner` move to that radius × character.tight. The other corners take the signature corner
 * radius the caller passes (already tight), and detail radii stay as authored.
 */
export function tightenKept(shape: ShapeElement, grid: GridTokens): ShapeElement {
  const k = character.tight;
  const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6;
  const tighten = (r: number): number => (near(r, grid.radii.outer) || near(r, grid.radii.inner) ? r * k : r);
  return { ...shape, vertices: shape.vertices.map((v, i) => (shape.keep.includes(i) ? { ...v, r: tighten(v.r) } : v)) };
}

/**
 * A `clear` test for the chamfer ladder: the edge stretch a leg removes (from the corner to one
 * stroke short of the new vertex, so a stroke may still meet the cut's end) keeps a full stroke of
 * clearance from every other element's centreline (an envelope flap, a card stripe).
 */
export function clearOf(others: readonly G.Subpath[], stroke: number): (from: Vec, to: Vec) => boolean {
  return (from, to) => {
    const len = G.dist(from, to) - stroke;
    if (len <= 0 || !others.length) return true;
    const u = G.norm(G.sub(to, from));
    const n = Math.max(2, Math.ceil(len / 0.25));
    for (let i = 0; i <= n; i++) {
      const q = G.add(from, G.mul(u, (i / n) * len));
      if (others.some((sp) => G.nearestOnSubpath(sp, q).distance < stroke - 1e-6)) return false;
    }
    return true;
  };
}

/**
 * The house chamfer (tuned after golden round 6): container radii × character.tight, then the
 * top-right signature corner cut at 45° with a leg from `character.chamferLegs` × radii.outer, the
 * longest that fits (4.5 / 3 / 1.5 at UI: 3 / 2 / 1 whole pixels at 16px) and does not cut under
 * another stroke; when none fits, the corner stays a sharp mitred point.
 */
export function tunedChamferContainer(shape: ShapeElement, grid: GridTokens, others: readonly G.Subpath[] = []): ShapeElement {
  // Legs scale with the radii (×1.6 at Display) but edges with the grid (×2): judge the fit on UI
  // proportions so both sizes pick the same step of the ladder.
  const fit = (character.chamferFit * grid.radii.outer) / (ui.radii.outer * grid.scale);
  return chamferContainer(
    tightenKept(shape, grid),
    grid.signature.cornerRadius * character.tight,
    character.chamferLegs.map((f) => grid.radii.outer * f),
    { fit, clear: clearOf(others, grid.stroke) },
  );
}

/** Centrelines of every element of the icon except `self` (badges have none yet at spec time). */
const otherGeometry = (icon: ResolvedIcon, self: Element): G.Subpath[] =>
  icon.parts.flatMap((p) => p.elements.filter((e) => e !== self).flatMap((e) => elementGeometry(e, icon.grid)));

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
 * chamfer + leaf (the house character judged in golden round 6): the top-right signature corner chamfered at 45°,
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
      'Locked house character "chamfer" (tuned after golden round 6): container radii × 0.5 (tight), and the container ' +
      'top-right signature corner is a pixel-snapped 45° chamfer (legs 4.5 / 3 / 1.5 at UI, the longest that fits both ' +
      'edges). Open forms: the top-right terminal is squared, or the joint mitred (as corner-tr); no slant.',
    spec: containerSpec((el, ctx) => tunedChamferContainer(el, ctx.grid, otherGeometry(ctx.icon, el))),
    mark: markTopRight,
  },
  'chamfer-leaf-tr': {
    name: 'chamfer-leaf-tr',
    description:
      'Character "chamfer + leaf" (golden round 6; replaced by the tuned chamfer-tr): the container top-right ' +
      'signature corner is a 45° chamfer (legs = radii.outer) ' +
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
