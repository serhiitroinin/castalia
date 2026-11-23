import {
  allowedRadii,
  allowedStrokeWidths,
  detailBudgets,
  forbiddenNameWords,
  modifiers,
  optical,
} from '@castalia/rulebook';
import { geometry as G, type ShapeElement, type Vec } from '@castalia/dsl';
import type { CompiledIcon } from '@castalia/compiler';
import { validateMotion } from '@castalia/motion';

export type RuleName =
  | 'live-area'
  | 'stroke-width'
  | 'radius-scale'
  | 'min-gap'
  | 'detail-budget'
  | 'naming'
  | 'parts'
  | 'motion-parts'
  | 'precision'
  | 'ink-density';

export interface Issue {
  readonly icon: string;
  readonly part?: string;
  readonly rule: RuleName;
  readonly severity: 'error' | 'warning';
  readonly message: string;
  readonly fix: string;
  /** Which compile target produced it, e.g. `ui/corner`. */
  readonly target?: string;
}

const TOL = 1e-3;
const f = G.fmt;

// ---------------------------------------------------------------------------

/** Miter tips of sharp vertices that use a mitre join (ink pokes past half a stroke there). */
function miterTips(shape: ShapeElement, hw: number): Vec[] {
  const tips: Vec[] = [];
  const n = shape.vertices.length;
  for (const i of shape.miter) {
    const v = shape.vertices[i];
    const prev = shape.vertices[(i - 1 + n) % n];
    const next = shape.vertices[(i + 1) % n];
    if (!v || !prev || !next) continue;
    const V: Vec = [v.x, v.y];
    const u1 = G.norm(G.sub([prev.x, prev.y], V));
    const u2 = G.norm(G.sub([next.x, next.y], V));
    const theta = Math.acos(Math.max(-1, Math.min(1, G.dot(u1, u2))));
    if (theta < 1e-6) continue;
    const out = G.norm(G.mul(G.add(u1, u2), -1));
    tips.push(G.add(V, G.mul(out, hw / Math.sin(theta / 2))));
  }
  return tips;
}

export function liveArea(c: CompiledIcon): Issue[] {
  const { grid } = c;
  const issues: Issue[] = [];
  for (const part of c.parts) {
    for (const el of part.elements) {
      // Overshoot (round / pointed) ink may bleed into the padding.
      const bleed = 'options' in el.source && el.source.options.overshoot ? optical.bleed * grid.scale : 0;
      const lo = grid.padding - bleed - TOL;
      const hi = grid.viewBox - grid.padding + bleed + TOL;
      const pad = el.kind === 'dot' ? 0 : el.strokeWidth / 2;
      const b = G.subpathBounds([...el.subpaths, ...el.holes], pad);
      if (el.source.kind === 'shape') for (const t of miterTips(el.source, el.strokeWidth / 2)) G.extendBounds(b, t);
      // Open-form signature: square-cap corners and mitre tips poke past the half-stroke envelope.
      for (const t of el.signature?.tips ?? []) G.extendBounds(b, t);
      if (b.minX < lo || b.minY < lo || b.maxX > hi || b.maxY > hi) {
        issues.push({
          icon: c.id,
          part: part.name,
          rule: 'live-area',
          severity: 'error',
          message: `${el.kind} ink spans x ${f(b.minX)}..${f(b.maxX)}, y ${f(b.minY)}..${f(b.maxY)}; live area is ${grid.padding}..${grid.viewBox - grid.padding}${bleed ? ` (+${bleed} overshoot bleed)` : ''}`,
          fix: 'Move or shrink the element so its centreline sits at least half a stroke inside the live area (use ctx.hw).',
        });
      }
    }
  }
  return issues;
}

export function strokeWidths(c: CompiledIcon): Issue[] {
  const allowed = allowedStrokeWidths(c.size);
  const issues: Issue[] = [];
  for (const m of c.svg.matchAll(/stroke-width="([^"]+)"/g)) {
    const w = Number(m[1]);
    if (!allowed.some((a) => Math.abs(a - w) < TOL)) {
      issues.push({
        icon: c.id,
        rule: 'stroke-width',
        severity: 'error',
        message: `stroke-width ${m[1]} is not a ${c.size} token (${allowed.join(', ')})`,
        fix: 'Use the main stroke, or hairline() at Display/rich.',
      });
    }
  }
  return issues;
}

export function radiusScale(c: CompiledIcon): Issue[] {
  const allowed = allowedRadii(c.size);
  const issues: Issue[] = [];
  for (const part of c.resolved.parts) {
    for (const el of part.elements) {
      if (el.kind !== 'shape') continue;
      el.vertices.forEach((v, i) => {
        if (!allowed.some((a) => Math.abs(a - v.r) < TOL)) {
          issues.push({
            icon: c.id,
            part: part.name,
            rule: 'radius-scale',
            severity: 'error',
            message: `vertex ${i} radius ${f(v.r)} is off the ${c.size} radius scale (${allowed.map(f).join(', ')})`,
            fix: 'Use ctx.r.outer / ctx.r.inner / ctx.r.detail or 0.',
          });
        }
      });
    }
  }
  return issues;
}

interface LineRef {
  readonly part: string;
  readonly el: number;
  readonly sp: number;
  readonly seg: number;
  readonly p0: Vec;
  readonly p1: Vec;
  readonly sw: number;
}

const PARALLEL_SIN = Math.sin((5 * Math.PI) / 180);

/** Ink gap between parallel straight strokes must be >= grid.minGap. (Arcs: TODO.) */
export function minGap(c: CompiledIcon): Issue[] {
  const lines: LineRef[] = [];
  let elIdx = 0;
  for (const part of c.parts) {
    for (const el of part.elements) {
      el.subpaths.forEach((sp, spi) =>
        sp.segments.forEach((s, si) => {
          if (s.type === 'line' && G.segLength(s) > 0.25)
            lines.push({ part: part.name, el: elIdx, sp: spi, seg: si, p0: s.p0, p1: s.p1, sw: el.strokeWidth });
        }),
      );
      elIdx++;
    }
  }
  const issues: Issue[] = [];
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      const a = lines[i]!;
      const b = lines[j]!;
      if (a.el === b.el && a.sp === b.sp && Math.abs(a.seg - b.seg) <= 1) continue;
      const da = G.norm(G.sub(a.p1, a.p0));
      const db = G.norm(G.sub(b.p1, b.p0));
      if (Math.abs(G.cross(da, db)) > PARALLEL_SIN) continue;
      const la = G.dist(a.p0, a.p1);
      const t0 = G.dot(G.sub(b.p0, a.p0), da);
      const t1 = G.dot(G.sub(b.p1, a.p0), da);
      const overlap = Math.min(la, Math.max(t0, t1)) - Math.max(0, Math.min(t0, t1));
      if (overlap <= 0.5) continue;
      const mid: Vec = G.lerp(b.p0, b.p1, 0.5);
      const d = Math.abs(G.cross(da, G.sub(mid, a.p0)));
      if (d < TOL) continue;
      const ink = d - (a.sw + b.sw) / 2;
      if (ink < c.grid.minGap - TOL) {
        issues.push({
          icon: c.id,
          part: a.part === b.part ? a.part : `${a.part}+${b.part}`,
          rule: 'min-gap',
          severity: 'error',
          message: `parallel strokes ${f(ink)} apart (ink); minimum is ${c.grid.minGap}`,
          fix: `Move them at least ${f(c.grid.minGap - ink)} further apart or drop one.`,
        });
      }
    }
  }
  return issues;
}

export function detailBudget(c: CompiledIcon): Issue[] {
  const count = c.parts.reduce((a, p) => a + p.elements.length, 0);
  const max = detailBudgets[c.tier][c.size];
  return count > max
    ? [
        {
          icon: c.id,
          rule: 'detail-budget',
          severity: 'error',
          message: `${count} elements exceed the ${c.tier}/${c.size} budget of ${max}`,
          fix: 'Remove detail, or move the icon to a richer tier if the concept needs it.',
        },
      ]
    : [];
}

const NAME_RE = /^[a-z]+(-[a-z]+)*$/;
/** Modifiers that can never be the object (first word). */
const PURE_MODIFIERS = new Set(['plus', 'minus', 'x', 'check', 'alert', 'off', 'up', 'down', 'left', 'right']);
const NAME_FIXES: Record<string, string> = {
  add: 'plus',
  new: 'plus',
  remove: 'minus',
  delete: 'x',
  close: 'x',
};

export function naming(id: string): Issue[] {
  const issues: Issue[] = [];
  const issue = (message: string, fix: string): void => {
    issues.push({ icon: id, rule: 'naming', severity: 'error', message, fix });
  };
  if (/\d/.test(id)) issue(`"${id}" contains digits`, 'Drop numbers; describe the difference in words.');
  if (!NAME_RE.test(id)) {
    issue(`"${id}" is not kebab-case letters`, 'Use lowercase words joined by single hyphens.');
    return issues;
  }
  const words = id.split('-');
  for (const w of words) {
    if ((forbiddenNameWords as readonly string[]).includes(w)) {
      const to = NAME_FIXES[w];
      issue(
        `"${w}" is not in the naming vocabulary`,
        to ? `Use the modifier "-${to}" as a suffix.` : `Drop "${w}"; variants live in folders, not names.`,
      );
    }
  }
  const first = words[0] ?? '';
  if (words.length > 1 && PURE_MODIFIERS.has(first)) {
    issue(`"${id}" starts with a modifier`, `Object first: "${[...words.slice(1), first].join('-')}".`);
  }
  // Modifiers belong at the end: a modifier followed by a non-modifier word is out of order.
  const mods = modifiers as readonly string[];
  for (let i = 1; i < words.length - 1; i++) {
    const w = words[i] ?? '';
    const next = words[i + 1] ?? '';
    if (PURE_MODIFIERS.has(w) && !mods.includes(next)) {
      issue(`modifier "${w}" must be a suffix`, `Move "-${w}" to the end of the id.`);
    }
  }
  return issues;
}

export function parts(c: CompiledIcon): Issue[] {
  const issues: Issue[] = [];
  if (c.parts.length === 0) {
    issues.push({ icon: c.id, rule: 'parts', severity: 'error', message: 'no named parts', fix: 'Return at least one part.' });
  }
  for (const p of c.parts) {
    if (!NAME_RE.test(p.name)) {
      issues.push({
        icon: c.id,
        part: p.name,
        rule: 'parts',
        severity: 'error',
        message: `part name "${p.name}" is not kebab-case`,
        fix: 'Name parts after what they depict: body, lid, clapper, lens.',
      });
    }
  }
  // Motion ships for the outline targets only (see emitIcon), so solid compiles may merge parts away.
  if (c.motion && c.variant !== 'solid') {
    for (const m of validateMotion(c.motion, c.parts.map((p) => p.name))) {
      issues.push({ icon: c.id, rule: 'motion-parts', severity: 'error', message: `${m.path}: ${m.message}`, fix: 'Reference an existing part, token or trigger.' });
    }
  }
  return issues;
}

export function precision(c: CompiledIcon): Issue[] {
  const bad = c.svg.match(/-?\d+\.\d{4,}/g);
  return bad
    ? [
        {
          icon: c.id,
          rule: 'precision',
          severity: 'error',
          message: `${bad.length} numbers exceed 3 decimals (e.g. ${bad[0]})`,
          fix: 'Round through geometry.fmt; never print raw floats.',
        },
      ]
    : [];
}

export const rules = {
  'live-area': liveArea,
  'stroke-width': strokeWidths,
  'radius-scale': radiusScale,
  'min-gap': minGap,
  'detail-budget': detailBudget,
  parts,
  precision,
} as const;
