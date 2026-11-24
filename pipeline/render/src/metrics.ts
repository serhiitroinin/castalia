import type { CompiledIcon } from '@castalia/compiler';
import { rasterize, type Pixels } from './raster.js';

export interface PixelMetrics {
  readonly icon: string;
  readonly target: string;
  readonly px: number;
  /** Ink coverage: sum of alpha / pixel count (0..1). */
  readonly inkDensity: number;
  /** Share of inked pixels that are partially covered (blur/softness; lower = crisper). */
  readonly blur: number;
  /** Pixels where two elements that are apart at high resolution touch at `px` (no clear pixel between). */
  readonly collisions: number;
  /** Element pairs that merge. */
  readonly collidingPairs: readonly string[];
  /**
   * Optical centre minus canvas centre, in output pixels (+x right, +y down): the midpoint of the ink
   * bounding-box centre and the alpha-weighted ink centroid.
   */
  readonly opticalOffset: readonly [number, number];
  /** Alpha-weighted ink centroid minus canvas centre, in output pixels. */
  readonly centroidOffset: readonly [number, number];
  /** Ink bounding-box centre (pixels with coverage > INK_EDGE) minus canvas centre, in output pixels. */
  readonly boxOffset: readonly [number, number];
}

interface ElementSvg {
  readonly label: string;
  readonly svg: string;
}

/**
 * One standalone SVG per drawn element (labels: `part#index`). Relies on renderSvg's one-element-per-line output;
 * a signature stub line (the only element-level `stroke-linecap`) joins the element before it, and the optional
 * `<defs>` line after the root is kept in every piece.
 */
export function elementSvgs(svg: string): ElementSvg[] {
  const lines = svg.trim().split('\n');
  // The root plus its one-line <defs> (a slanted terminal's clip path), which every piece needs.
  const head = lines[1]?.startsWith('<defs>') ? 2 : 1;
  const root = lines.slice(0, head).join('\n');
  const out: ElementSvg[] = [];
  let part = '';
  let idx = 0;
  for (const line of lines.slice(head)) {
    const g = /^<g data-part="([^"]+)"/.exec(line);
    if (g) {
      part = g[1] ?? '';
      idx = 0;
    } else if (/^<path\b[^>]*\bstroke-linecap=/.test(line) && out.length) {
      // The open-form signature stub (squared end / mitred joint) belongs to the element drawn just before it.
      const prev = out[out.length - 1]!;
      out[out.length - 1] = { label: prev.label, svg: prev.svg.replace(/\n<\/svg>$/, `\n${line}\n</svg>`) };
    } else if (/^<(path|circle)\b/.test(line)) {
      out.push({ label: `${part}#${idx++}`, svg: `${root}\n${line}\n</svg>` });
    }
  }
  return out;
}

/** Coverage above which a pixel reads as ink rather than antialiasing. */
const SOLID = 0.5;

/** Coverage above which a pixel counts toward the ink bounding box (ignores faint antialiasing fringes). */
const INK_EDGE = 0.25;

const alphaAt = (p: Pixels, i: number): number => (p.data[i * 4 + 3] ?? 0) / 255;

/** Do two elements' inks touch at a resolution where they should be clearly separate? */
function overlapsAt(a: string, b: string, px: number, threshold: number): boolean {
  const pa = rasterize(a, px);
  const pb = rasterize(b, px);
  const n = pa.width * pa.height;
  for (let i = 0; i < n; i++) if (alphaAt(pa, i) > threshold && alphaAt(pb, i) > threshold) return true;
  return false;
}

export function pixelMetrics(c: CompiledIcon, px = 16, target = ''): PixelMetrics {
  const img = rasterize(c.svg, px);
  const n = img.width * img.height;
  let sum = 0;
  let inked = 0;
  let partial = 0;
  let cx = 0;
  let cy = 0;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (let i = 0; i < n; i++) {
    const a = alphaAt(img, i);
    sum += a;
    if (a > INK_EDGE) {
      const x = i % img.width;
      const y = Math.floor(i / img.width);
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x + 1);
      y1 = Math.max(y1, y + 1);
    }
    if (a > 0.02) {
      inked++;
      if (a < 0.9) partial++;
    }
    cx += a * ((i % img.width) + 0.5);
    cy += a * (Math.floor(i / img.width) + 0.5);
  }

  // Collisions: element pairs whose inks are apart at 8× but share pixels at `px`.
  const els = elementSvgs(c.svg);
  const small = els.map((e) => rasterize(e.svg, px));
  const pairs: string[] = [];
  const hit = new Set<number>();
  for (let i = 0; i < els.length; i++) {
    for (let j = i + 1; j < els.length; j++) {
      const a = small[i]!;
      const b = small[j]!;
      // Merged = a solid pixel of A sits on or next to a solid pixel of B: no clear pixel left between them.
      const shared: number[] = [];
      const w = img.width;
      for (let k = 0; k < n; k++) {
        if (alphaAt(a, k) <= SOLID) continue;
        const x = k % w;
        const near = [k, x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w];
        if (near.some((q) => q >= 0 && q < n && alphaAt(b, q) > SOLID)) shared.push(k);
      }
      if (shared.length === 0) continue;
      if (overlapsAt(els[i]!.svg, els[j]!.svg, px * 8, 0.5)) continue; // they touch by construction
      pairs.push(`${els[i]!.label}~${els[j]!.label}`);
      for (const k of shared) hit.add(k);
    }
  }

  const r3 = (x: number): number => Math.round(x * 1000) / 1000;
  const centroid: [number, number] = sum ? [cx / sum - img.width / 2, cy / sum - img.height / 2] : [0, 0];
  const box: [number, number] = x1 > x0 ? [(x0 + x1) / 2 - img.width / 2, (y0 + y1) / 2 - img.height / 2] : [0, 0];
  // The eye places a figure between its outline's centre and its centre of mass: a pure centroid
  // flags every arrowhead, tray and triangle apex, a pure box centre misses lopsided mass. Average both.
  const optical: [number, number] = [(centroid[0] + box[0]) / 2, (centroid[1] + box[1]) / 2];
  return {
    icon: c.id,
    target,
    px,
    inkDensity: r3(sum / n),
    blur: r3(inked ? partial / inked : 0),
    collisions: hit.size,
    collidingPairs: pairs,
    opticalOffset: [r3(optical[0]), r3(optical[1])],
    centroidOffset: [r3(centroid[0]), r3(centroid[1])],
    boxOffset: [r3(box[0]), r3(box[1])],
  };
}
