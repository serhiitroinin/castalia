import type { SignatureVariant } from '@castalia/rulebook';
import { geometry as G, type Element, type GapSite, type ResolvedIcon, type ShapeElement } from '@castalia/dsl';
import type { ChosenGap, PassContext, SignaturePass, WorkElement } from './types.js';

// ---------------------------------------------------------------------------
// corner — containers: bottom-left vertex sharp (mitred), other corners at the signature radius.
// ---------------------------------------------------------------------------

/** Index of the vertex the corner signature sharpens: the most bottom-left (max y − x). */
export function signatureVertex(shape: ShapeElement): number | null {
  let best: number | null = null;
  let bestScore = -Infinity;
  shape.vertices.forEach((v, i) => {
    const endpoint = !shape.closed && (i === 0 || i === shape.vertices.length - 1);
    if (endpoint || shape.keep.includes(i)) return;
    const score = v.y - v.x;
    if (score > bestScore + 1e-9) {
      bestScore = score;
      best = i;
    }
  });
  return best;
}

function sharpenContainer(shape: ShapeElement, radius: number): ShapeElement {
  const target = signatureVertex(shape);
  if (target === null) return shape;
  const n = shape.vertices.length;
  const vertices = shape.vertices.map((v, i) => {
    const endpoint = !shape.closed && (i === 0 || i === n - 1);
    if (endpoint || shape.keep.includes(i)) return v;
    return { ...v, r: i === target ? 0 : radius };
  });
  return { ...shape, vertices, miter: [target] };
}

function mapElements(icon: ResolvedIcon, fn: (el: Element) => Element): ResolvedIcon {
  return { ...icon, parts: icon.parts.map((p) => ({ ...p, elements: p.elements.map(fn) })) };
}

function cornerSpec(icon: ResolvedIcon, ctx: PassContext): ResolvedIcon {
  return mapElements(icon, (el) =>
    el.kind === 'shape' && el.container ? sharpenContainer(el, ctx.grid.signature.cornerRadius) : el,
  );
}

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

export const signaturePasses: Record<SignatureVariant, SignaturePass> = {
  control: { name: 'control', description: 'No signature (control).' },
  corner: {
    name: 'corner',
    description: 'Containers: bottom-left corner sharp with a mitre join; other corners at the signature radius.',
    spec: cornerSpec,
  },
  gaps: {
    name: 'gaps',
    description: 'One rule-picked breathing gap per icon at a construction-marked site.',
    geometry: (els, ctx) => applyGap(els, ctx, () => true),
  },
  hybrid: {
    name: 'hybrid',
    description: 'Corner signature on containers + a gap only where strokes meet or cross (never on containers).',
    spec: cornerSpec,
    geometry: (els, ctx) => applyGap(els, ctx, (el, site) => site.mode !== 'break' && !isContainer(el)),
  },
};

/** Register or replace a signature pass (for experiments beyond the four bake-off variants). */
export function registerSignature(pass: SignaturePass): void {
  signaturePasses[pass.name] = pass;
}
