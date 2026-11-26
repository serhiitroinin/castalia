import { defineIcon, polygon, roundedRect, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { is16, markedFile, placeOnSheet, strokeK } from './file-check.ts';
import { playTriangle } from './play.ts';
import { PLAY } from './step-forward.ts';
import { BODY, WEDGE } from './video.ts';

/**
 * video's camcorder at scale `f` of its body and wedge, its ink box centred on `c`: the body a squircle
 * (reach 2, the ladder's step for a body this small), the lens wedge flaring right from the body's side
 * (outer corners reach 1.2). The wedge keeps at least two strokes of length, so its mouth stays a stroke
 * clear of the body's side.
 */
function camcorder(ctx: Ctx, c: Vec, f: number): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const bw = (BODY.r - BODY.l) * f;
  const bh = (BODY.b - BODY.t) * f;
  const wl = Math.max((WEDGE.x1 - WEDGE.x0) * f, 2 * k);
  const inner = WEDGE.inner * f;
  const outer = Math.min(WEDGE.outer * f, bh / 2);
  const x0 = c[0] - (bw + wl) / 2;
  const x1 = x0 + bw;
  const x2 = x1 + wl;
  return [
    roundedRect(...p(x0, c[1] - bh / 2), s(bw), s(bh), s(2)),
    polygon([
      [...p(x1, c[1] - inner), 0],
      [...p(x2, c[1] - outer), s(1.2)],
      [...p(x2, c[1] + outer), s(1.2)],
      [...p(x1, c[1] + inner), 0],
    ]),
  ];
}

/** file-play's triangle (the family's soft play triangle, centroid a quarter right) at scale `f`, centred on `c`. */
function triangle(ctx: Ctx, c: Vec, f: number): Element[] {
  return [playTriangle(ctx, c[0] + 0.25 - (PLAY.along * f) / 3, c[1], f)];
}

/**
 * File-video: the sheet with video's camcorder (body and lens wedge) under the fold, as large as the room
 * allows. 16: a camcorder small enough to fit has no counter left in its body or wedge, so the 16px
 * drawing falls back to file-play's triangle. No solid.
 */
export default defineIcon({
  id: 'file-video',
  tier: 'standard',
  tags: ['document', 'movie', 'film', 'clip', 'mp4', 'media'],
  category: 'files',
  parts: (ctx) => {
    if (is16(ctx)) {
      const { c, f } = placeOnSheet(ctx, (q, g) => triangle(ctx, q, g), { hi: 0.6, lo: 0.25, enough: 0.5, top: 10, left: 10 });
      return markedFile(ctx, triangle(ctx, c, f), c);
    }
    const { c, f } = placeOnSheet(ctx, (q, g) => camcorder(ctx, q, g), { hi: 0.6, lo: 0.3, enough: 0.55, top: 10, left: 10 });
    return markedFile(ctx, camcorder(ctx, c, f), c);
  },
});
