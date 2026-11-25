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

/** Prefix of every id the compiler emits (`<prefix>-<icon>[-display][-16|-20][-solid]-knock`). */
export const ID_PREFIX = 'castalia';

function elementSvg(el: CompiledElement, grid: GridTokens, maskId?: string): string {
  const attrs: string[] = [];
  if (el.strokeWidth !== grid.stroke) attrs.push(`stroke-width="${f(el.strokeWidth)}"`);
  if (el.filled) {
    attrs.push('fill="currentColor"');
    if (el.holes.length) attrs.push('fill-rule="evenodd"');
  }
  if (el.kind === 'dot') attrs.push('stroke="none"');
  if (el.filled && maskId && el.kind !== 'dot') attrs.push(`mask="url(#${maskId})"`);
  const extra = attrs.length ? ' ' + attrs.join(' ') : '';
  const c = el.holes.length ? null : asCircle(el.subpaths);
  if (c) return `<circle cx="${f(c.cx)}" cy="${f(c.cy)}" r="${f(c.r)}"${extra}/>`;
  if (el.filled && el.holes.length && el.strokeWidth > 0) {
    // Holes are authored as the visible counter: fill with them cut out (even-odd), but stroke
    // only the outer contour, so the stroke's half-width never closes a hole back up.
    const stroke = attrs.filter((a) => !a.startsWith('fill'));
    const sx = stroke.length ? ' ' + stroke.join(' ') : '';
    const mask = maskId ? ` mask="url(#${maskId})"` : '';
    const fill = `<path d="${G.subpathsToD([...el.subpaths, ...el.holes])}" fill="currentColor" fill-rule="evenodd" stroke="none"${mask}/>`;
    return `${fill}\n<path d="${G.subpathsToD(el.subpaths)}"${sx}/>`;
  }
  const d = G.subpathsToD([...el.subpaths, ...el.holes]);
  return `<path d="${d}"${extra}/>`;
}

/**
 * Solid knockouts: a mask, white everywhere except the knocked strokes and dots (black), applied
 * to the filled shapes. Lines outside the container (calendar rings, bell clapper) stay ink.
 */
function knockMask(grid: GridTokens, knocks: readonly CompiledElement[], id: string): string {
  const vb = f(grid.viewBox);
  const cut = knocks.map((el) => {
    const c = asCircle(el.subpaths);
    if (el.kind === 'dot' && c) return `<circle cx="${f(c.cx)}" cy="${f(c.cy)}" r="${f(c.r)}" fill="#000" stroke="none"/>`;
    const w = el.strokeWidth !== grid.stroke ? ` stroke-width="${f(el.strokeWidth)}"` : '';
    return `<path d="${G.subpathsToD(el.subpaths)}" stroke="#000"${w}/>`;
  });
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${vb}" height="${vb}"><rect width="${vb}" height="${vb}" fill="#fff" stroke="none"/>${cut.join('')}</mask>`;
}

/**
 * Plain standalone SVG: currentColor, editable stroke-width, parts as `<g data-part data-origin>`.
 * `idBase` (e.g. `castalia-mail-solid`) names the solid knockout mask; it sits in one `<defs>` line
 * right after the root, in user space, so it moves with any part transform.
 */
export function renderSvg(grid: GridTokens, parts: readonly CompiledPart[], idBase = ID_PREFIX): string {
  const vb = grid.viewBox;
  const lines = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${vb}" height="${vb}" viewBox="0 0 ${vb} ${vb}" fill="none" stroke="currentColor" stroke-width="${f(grid.stroke)}" stroke-linecap="round" stroke-linejoin="round">`,
  ];
  const defs: string[] = [];
  const body: string[] = [];
  const knocks = parts.flatMap((p) => p.elements.filter((el) => el.knock));
  const maskId = knocks.length ? `${idBase}-knock` : undefined;
  for (const p of parts) {
    const ink = p.elements.filter((el) => !el.knock);
    if (ink.length === 0) continue;
    body.push(`<g data-part="${p.name}" data-origin="${f(p.origin[0])} ${f(p.origin[1])}">`);
    for (const el of ink) body.push(elementSvg(el, grid, maskId));
    body.push('</g>');
  }
  if (maskId) defs.push(knockMask(grid, knocks, maskId));
  if (defs.length) lines.push(`<defs>${defs.join('')}</defs>`);
  lines.push(...body);
  lines.push('</svg>');
  return lines.join('\n') + '\n';
}
