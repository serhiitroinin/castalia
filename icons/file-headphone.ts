import { defineIcon, dot, path, type Ctx, type Element } from '@castalia/dsl';
import { FILE, markedFile, strokeK } from './file-check.ts';

/**
 * Headphones sized to the room under the fold (UI units): a half-round band whose legs drop 3 (2 at 16)
 * and end in cups, each two overlapping dots wider than the stroke (cassette-tape's small reels), a short
 * upright oval. A shrunk headphones.ts loses its cups' counters below 24, so the cups here are solid. The
 * cups keep about a stroke clear of the page's sides and floor; the band rises toward the fold.
 */
function phones(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const d = Math.max(1.75, 0.82 * k);
  const clear = 1.5 * k + 0.25;
  const R = Math.max(3, FILE.r - clear - d - 12);
  const yd = FILE.b - clear - d;
  const yc = yd - (k > 2 ? 2 : 3);
  const tall = k > 2 ? 0.75 : 1;
  const f = (n: number) => Math.round(n * 1000) / 1000;
  const [lx, ly] = p(12 - R, yd);
  const [, cy] = p(0, yc);
  const [rx] = p(12 + R, yc);
  const rr = f(s(R));
  return [
    path(`M${f(lx)} ${f(ly)}V${f(cy)}A${rr} ${rr} 0 0 1 ${f(rx)} ${f(cy)}V${f(ly)}`),
    ...[12 - R, 12 + R].flatMap((x) => [dot(p(x, yd - tall), s(d)), dot(p(x, yd), s(d))]),
  ];
}

/**
 * File-headphone: the sheet with a pair of headphones (half-round band, round cups) under the fold.
 * Audio file, podcast, listening. No solid.
 */
export default defineIcon({
  id: 'file-headphone',
  tier: 'standard',
  tags: ['document', 'audio', 'music', 'listen', 'podcast', 'headphones'],
  category: 'files',
  parts: (ctx) => markedFile(ctx, phones(ctx), [12, 15]),
});
