import type { GridTokens } from '@castalia/rulebook';
import { geometry as G, type Subpath } from '@castalia/dsl';
import type { CompiledElement, CompiledPart } from './types.js';

const f = G.fmt;

/** A closed subpath that is exactly one full circle (so it can be emitted as `<circle>`). */
function asCircle(sps: readonly Subpath[]): { cx: number; cy: number; r: number } | null {
  if (sps.length !== 1) return null;
  const sp = sps[0];
  const seg = sp?.segments[0];
  if (!sp || !sp.closed || sp.segments.length !== 1 || !seg || seg.type !== 'arc') return null;
  if (Math.abs(Math.abs(seg.a1 - seg.a0) - 2 * Math.PI) > 1e-6) return null;
  return { cx: seg.c[0], cy: seg.c[1], r: seg.r };
}

/** Prefix of every id the compiler emits (`<prefix>-<icon>[-display][-solid]-cut`). */
export const ID_PREFIX = 'castalia';

/**
 * The signature stub drawn over an element: butt caps for a terminal (its stub carries the square
 * end as geometry), mitre join for a joint, and
 * for a slanted terminal a square cap clipped by `clipId` (so it still follows `stroke-width`).
 */
function stubSvg(el: CompiledElement, grid: GridTokens, clipId?: string): string {
  const m = el.signature!;
  const attrs = [`d="${G.subpathToD(m.stub)}"`];
  if (el.strokeWidth !== grid.stroke) attrs.push(`stroke-width="${f(el.strokeWidth)}"`);
  // A squared terminal's stub already runs hw past the endpoint, so it is butt-capped: a square
  // cap at its start would reach back over the base and double the edge there.
  attrs.push(m.kind === 'joint' ? 'stroke-linecap="butt" stroke-linejoin="miter"' : m.kind === 'terminal' ? 'stroke-linecap="butt"' : 'stroke-linecap="square"');
  if (clipId) attrs.push(`clip-path="url(#${clipId})"`);
  return `<path ${attrs.join(' ')}/>`;
}

function elementSvg(el: CompiledElement, grid: GridTokens, clipId?: string): string {
  const body = elementBody(el, grid);
  return el.signature ? `${body}\n${stubSvg(el, grid, clipId)}` : body;
}

function elementBody(el: CompiledElement, grid: GridTokens): string {
  const attrs: string[] = [];
  if (el.strokeWidth !== grid.stroke) attrs.push(`stroke-width="${f(el.strokeWidth)}"`);
  if (el.miter) attrs.push('stroke-linejoin="miter"');
  if (el.filled) {
    attrs.push('fill="currentColor"');
    if (el.holes.length) attrs.push('fill-rule="evenodd"');
  }
  if (el.kind === 'dot') attrs.push('stroke="none"');
  const extra = attrs.length ? ' ' + attrs.join(' ') : '';
  const c = el.holes.length ? null : asCircle(el.subpaths);
  if (c) return `<circle cx="${f(c.cx)}" cy="${f(c.cy)}" r="${f(c.r)}"${extra}/>`;
  if (el.filled && el.holes.length && el.strokeWidth > 0) {
    // Holes are authored as the visible counter: fill with them cut out (even-odd), but stroke
    // only the outer contour, so the stroke's half-width never closes a hole back up.
    const stroke = attrs.filter((a) => !a.startsWith('fill'));
    const sx = stroke.length ? ' ' + stroke.join(' ') : '';
    const fill = `<path d="${G.subpathsToD([...el.subpaths, ...el.holes])}" fill="currentColor" fill-rule="evenodd" stroke="none"/>`;
    return `${fill}\n<path d="${G.subpathsToD(el.subpaths)}"${sx}/>`;
  }
  const d = G.subpathsToD([...el.subpaths, ...el.holes]);
  return `<path d="${d}"${extra}/>`;
}

/**
 * Plain standalone SVG: currentColor, editable stroke-width, parts as `<g data-part data-origin>`.
 * `idBase` (e.g. `castalia-check`) names the clip paths a slanted terminal needs; they sit in one
 * `<defs>` line right after the root, in user space, so they move with any part transform.
 */
export function renderSvg(grid: GridTokens, parts: readonly CompiledPart[], idBase = ID_PREFIX): string {
  const vb = grid.viewBox;
  const lines = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${vb}" height="${vb}" viewBox="0 0 ${vb} ${vb}" fill="none" stroke="currentColor" stroke-width="${f(grid.stroke)}" stroke-linecap="round" stroke-linejoin="round">`,
  ];
  const clips: string[] = [];
  const body: string[] = [];
  for (const p of parts) {
    body.push(`<g data-part="${p.name}" data-origin="${f(p.origin[0])} ${f(p.origin[1])}">`);
    for (const el of p.elements) {
      const clip = el.signature?.clip;
      let clipId: string | undefined;
      if (clip) {
        clipId = `${idBase}-cut${clips.length ? `-${clips.length + 1}` : ''}`;
        clips.push(`<clipPath id="${clipId}"><path d="${G.subpathToD(clip)}"/></clipPath>`);
      }
      body.push(elementSvg(el, grid, clipId));
    }
    body.push('</g>');
  }
  if (clips.length) lines.push(`<defs>${clips.join('')}</defs>`);
  lines.push(...body);
  lines.push('</svg>');
  return lines.join('\n') + '\n';
}
