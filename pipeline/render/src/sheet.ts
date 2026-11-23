import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { themes } from './raster.js';

export interface SheetColumn {
  readonly label: string;
  /** One SVG per row (null = empty cell). */
  readonly cells: readonly (string | null)[];
}

export interface SheetSpec {
  readonly title: string;
  readonly rows: readonly string[];
  readonly columns: readonly SheetColumn[];
  /** Pixel sizes drawn in each cell, at 1:1 so small sizes show their real rasterisation. */
  readonly sizes: readonly number[];
  readonly subtitle?: string;
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Re-root an arbitrary SVG document as a nested <svg> at integer x/y with a square box. */
export function nestSvg(svg: string, x: number, y: number, size: number, color: string): string {
  const s = svg
    .replace(/<\?xml[^>]*>/g, '')
    .replace(/<!DOCTYPE[^>]*>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
  const m = /<svg\b([^>]*)>/i.exec(s);
  if (!m) throw new Error('nestSvg: no <svg> root');
  let attrs = m[1] ?? '';
  const selfClosing = attrs.trimEnd().endsWith('/');
  if (selfClosing) attrs = attrs.trimEnd().slice(0, -1);
  const num = (name: string): number | null => {
    const a = new RegExp(`\\s${name}="([\\d.]+)`).exec(attrs);
    return a ? Number(a[1]) : null;
  };
  const hasViewBox = /\sviewBox=/.test(attrs);
  const w = num('width') ?? 24;
  const h = num('height') ?? 24;
  attrs = attrs.replace(/\s(width|height|x|y|color)="[^"]*"/g, '');
  const vb = hasViewBox ? '' : ` viewBox="0 0 ${w} ${h}"`;
  const open = `<svg${attrs}${vb} x="${x}" y="${y}" width="${size}" height="${size}" color="${color}" overflow="hidden">`;
  const body = selfClosing ? '' : s.slice(m.index + m[0].length).replace(/<\/svg>\s*$/i, '');
  return open + body + '</svg>';
}

const MARGIN = 24;
const LABEL_W = 96;
const HEAD_H = 40;
const TITLE_H = 44;
const PAD = 12;
const GAP = 12;

/** Contact sheet as one SVG: rows × columns, each cell a light band and a dark band at every size. */
export function sheetSvg(spec: SheetSpec): string {
  const sizesW = spec.sizes.reduce((a, s) => a + s, 0) + GAP * (spec.sizes.length - 1);
  const bandW = sizesW + PAD * 2;
  const cellW = bandW * 2;
  const rowH = Math.max(...spec.sizes) + PAD * 2;
  const colGap = 16;
  const width = MARGIN * 2 + LABEL_W + spec.columns.length * (cellW + colGap) - colGap;
  const height = MARGIN * 2 + TITLE_H + HEAD_H + spec.rows.length * (rowH + 8) - 8;
  const L = themes.light;
  const D = themes.dark;
  const out: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="Helvetica, Arial, sans-serif">`,
    `<rect width="${width}" height="${height}" fill="#ececec"/>`,
    `<text x="${MARGIN}" y="${MARGIN + 18}" font-size="18" font-weight="bold" fill="#141414">${esc(spec.title)}</text>`,
  ];
  if (spec.subtitle) out.push(`<text x="${MARGIN}" y="${MARGIN + 36}" font-size="11" fill="#555">${esc(spec.subtitle)}</text>`);
  const top = MARGIN + TITLE_H;
  spec.columns.forEach((col, ci) => {
    const x = MARGIN + LABEL_W + ci * (cellW + colGap);
    out.push(`<text x="${x + cellW / 2}" y="${top + 16}" font-size="14" font-weight="bold" text-anchor="middle" fill="#141414">${esc(col.label)}</text>`);
    out.push(`<text x="${x + bandW / 2}" y="${top + 32}" font-size="10" text-anchor="middle" fill="#666">${spec.sizes.join(' · ')} light</text>`);
    out.push(`<text x="${x + bandW * 1.5}" y="${top + 32}" font-size="10" text-anchor="middle" fill="#666">${spec.sizes.join(' · ')} dark</text>`);
  });
  spec.rows.forEach((row, ri) => {
    const y = top + HEAD_H + ri * (rowH + 8);
    out.push(`<text x="${MARGIN}" y="${y + rowH / 2 + 4}" font-size="12" fill="#141414">${esc(row)}</text>`);
    spec.columns.forEach((col, ci) => {
      const x = MARGIN + LABEL_W + ci * (cellW + colGap);
      out.push(`<rect x="${x}" y="${y}" width="${bandW}" height="${rowH}" fill="${L.background}"/>`);
      out.push(`<rect x="${x + bandW}" y="${y}" width="${bandW}" height="${rowH}" fill="${D.background}"/>`);
      const svg = col.cells[ri];
      if (!svg) return;
      for (const [band, theme] of [[0, L], [1, D]] as const) {
        let ix = x + band * bandW + PAD;
        for (const s of spec.sizes) {
          // bottom-align so sizes share a baseline
          out.push(nestSvg(svg, ix, y + PAD + Math.max(...spec.sizes) - s, s, theme.ink));
          ix += s + GAP;
        }
      }
    });
  });
  out.push('</svg>');
  return out.join('\n');
}

/** Reference column from arbitrary SVG files, matched to rows by file basename (row id) or listed in order. */
export function referenceColumn(label: string, files: readonly string[], rows: readonly string[]): SheetColumn {
  const byName = new Map(files.map((f) => [basename(f).replace(/\.svg$/i, ''), f]));
  const matched = rows.map((r) => byName.get(r) ?? null);
  const cells = matched.some(Boolean) ? matched : rows.map((_, i) => files[i] ?? null);
  return { label, cells: cells.map((f) => (f ? readFileSync(f, 'utf8') : null)) };
}

/** Deterministic PRNG (mulberry32) for reproducible anonymised shuffles. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Shuffle columns and relabel them A, B, C… for blind judging.
 * Returns the anonymised columns and the key (letter → original label), which must be stored separately.
 */
export function anonymise(columns: readonly SheetColumn[], seed: number): { columns: SheetColumn[]; key: Record<string, string> } {
  const rnd = mulberry32(seed);
  const order = columns.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const key: Record<string, string> = {};
  const out = order.map((src, i) => {
    const letter = String.fromCharCode(65 + i);
    const col = columns[src]!;
    key[letter] = col.label;
    return { label: letter, cells: col.cells };
  });
  return { columns: out, key };
}
