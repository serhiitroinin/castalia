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

/** The signature stub drawn over an element: square cap for a terminal, mitre join for a joint. */
function stubSvg(el: CompiledElement, grid: GridTokens): string {
  const m = el.signature!;
  if (m.kind === 'slant') return `<path d="${G.subpathToD(m.stub)}" fill="currentColor" stroke="none"/>`;
  const attrs = [`d="${G.subpathToD(m.stub)}"`];
  if (el.strokeWidth !== grid.stroke) attrs.push(`stroke-width="${f(el.strokeWidth)}"`);
  attrs.push(m.kind === 'terminal' ? 'stroke-linecap="square"' : 'stroke-linecap="butt" stroke-linejoin="miter"');
  return `<path ${attrs.join(' ')}/>`;
}

function elementSvg(el: CompiledElement, grid: GridTokens): string {
  const body = elementBody(el, grid);
  return el.signature ? `${body}\n${stubSvg(el, grid)}` : body;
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

/** Plain standalone SVG: currentColor, editable stroke-width, parts as `<g data-part data-origin>`. */
export function renderSvg(grid: GridTokens, parts: readonly CompiledPart[]): string {
  const vb = grid.viewBox;
  const lines = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${vb}" height="${vb}" viewBox="0 0 ${vb} ${vb}" fill="none" stroke="currentColor" stroke-width="${f(grid.stroke)}" stroke-linecap="round" stroke-linejoin="round">`,
  ];
  for (const p of parts) {
    lines.push(`<g data-part="${p.name}" data-origin="${f(p.origin[0])} ${f(p.origin[1])}">`);
    for (const el of p.elements) lines.push(elementSvg(el, grid));
    lines.push('</g>');
  }
  lines.push('</svg>');
  return lines.join('\n') + '\n';
}
