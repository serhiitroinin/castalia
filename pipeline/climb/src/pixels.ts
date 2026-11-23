import { crc32, deflateSync } from 'node:zlib';
import { rasterize } from '@castalia/render';

/** Alpha plane (0..1) of an SVG rasterised to `px`. */
export function alphaPlane(svg: string, px: number): Float64Array {
  const img = rasterize(svg, px);
  const a = new Float64Array(img.width * img.height);
  for (let i = 0; i < a.length; i++) a[i] = (img.data[i * 4 + 3] ?? 0) / 255;
  return a;
}

/** Separable box blur with radius `r` on a w×w plane. */
export function boxBlur(a: Float64Array, w: number, r: number): Float64Array {
  const tmp = new Float64Array(a.length);
  const out = new Float64Array(a.length);
  const h = a.length / w;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0;
      let n = 0;
      for (let k = -r; k <= r; k++) {
        const xx = x + k;
        if (xx >= 0 && xx < w) {
          s += a[y * w + xx]!;
          n++;
        }
      }
      tmp[y * w + x] = s / n;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0;
      let n = 0;
      for (let k = -r; k <= r; k++) {
        const yy = y + k;
        if (yy >= 0 && yy < h) {
          s += tmp[yy * w + x]!;
          n++;
        }
      }
      out[y * w + x] = s / n;
    }
  return out;
}

/**
 * Perceptual similarity of two icons (0..1): cosine similarity of their blurred ink at 48px.
 * The blur makes it tolerant of stroke-weight and antialiasing differences, so it measures
 * whether the shapes sit in the same places, i.e. a traced or near-copied drawing.
 */
export function similarity(a: string, b: string, px = 48, blur = 2): number {
  const A = boxBlur(alphaPlane(a, px), px, blur);
  const B = boxBlur(alphaPlane(b, px), px, blur);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < A.length; i++) {
    dot += A[i]! * B[i]!;
    na += A[i]! * A[i]!;
    nb += B[i]! * B[i]!;
  }
  return na && nb ? Math.round((dot / Math.sqrt(na * nb)) * 1000) / 1000 : 0;
}

// ---------------------------------------------------------------------------
// Minimal PNG encoder (RGBA8) for diff images.

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td) >>> 0);
  return Buffer.concat([len, td, crc]);
}

export function encodePng(width: number, height: number, rgba: Uint8Array): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    Buffer.from(rgba.buffer, rgba.byteOffset + y * width * 4, width * 4).copy(raw, y * (width * 4 + 1) + 1);
  }
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

/**
 * Pixel diff of two renders at `px`: grey where both have ink, red where ink was removed
 * (only in `before`), blue where ink was added (only in `after`). Returns the PNG and the
 * share of pixels that changed by more than 10% coverage.
 */
export function diffPng(before: string, after: string, px = 48): { png: Buffer; changed: number } {
  const a = alphaPlane(before, px);
  const b = alphaPlane(after, px);
  const rgba = new Uint8Array(a.length * 4);
  let changed = 0;
  for (let i = 0; i < a.length; i++) {
    const common = Math.min(a[i]!, b[i]!);
    const removed = Math.max(0, a[i]! - b[i]!);
    const added = Math.max(0, b[i]! - a[i]!);
    if (removed > 0.1 || added > 0.1) changed++;
    const c = (v: number): number => Math.max(0, Math.min(255, Math.round(v)));
    rgba[i * 4] = c(255 - common * 190 - added * 230);
    rgba[i * 4 + 1] = c(255 - common * 190 - removed * 230 - added * 140);
    rgba[i * 4 + 2] = c(255 - common * 190 - removed * 230);
    rgba[i * 4 + 3] = 255;
  }
  return { png: encodePng(px, px, rgba), changed: Math.round((changed / a.length) * 1000) / 1000 };
}
