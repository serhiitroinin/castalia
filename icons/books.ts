import { defineIcon, line, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { BOOK } from './book.ts';

/**
 * Three books on a shelf, seen by their spines (UI units). Two stand upright side by side and share a
 * wall: the left one 4.5 wide and 2.5 shorter, the middle one 4.75 wide and as tall as `book` (its top
 * and the floor are book.ts's `t` and `b`). The third, 4.75 wide and 15.5 tall, leans 14° against the
 * middle one, its foot on the same floor. Everything is shifted 0.5 right so the group sits centred.
 */
const DX = 0.5;
const LEFT = { l: 2.75 + DX, r: 7.25 + DX, t: BOOK.t + 2.5 } as const;
const MID = { r: 12 + DX } as const;
/** Each spine's label band sits this far below its top. */
const BAND = 3.5;
const LEAN = { w: 4.75, h: 15.5, deg: 14 } as const;

/** The leaning book's corners (bottom-left, bottom-right, top-right, top-left), its top-left on the middle book's wall. */
function leanCorners(): Vec[] {
  const a = (LEAN.deg * Math.PI) / 180;
  const up: Vec = [-Math.sin(a), -Math.cos(a)];
  const across: Vec = [Math.cos(a), -Math.sin(a)];
  const bl: Vec = [MID.r + LEAN.h * Math.sin(a), BOOK.b];
  const at = (u: number, v: number): Vec => [bl[0] + u * across[0] + v * up[0], bl[1] + u * across[1] + v * up[1]];
  return [bl, at(LEAN.w, 0), at(LEAN.w, LEAN.h), at(0, LEAN.h)];
}

/** A band across the leaning book's spine, `v` up from its foot. */
function leanBand({ p }: Ctx, v: number, options: { min?: 20 } = {}): Element {
  const [bl, br, tr, tl] = leanCorners() as [Vec, Vec, Vec, Vec];
  const t = v / LEAN.h;
  const lerp = (a: Vec, b: Vec): Vec => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return line(p(...lerp(bl, tl)), p(...lerp(br, tr)), options);
}

/**
 * Books: a short row of books by their spines, two upright and one leaning on them. The upright pair
 * is one outline with a shared wall; each spine carries a label band (from 20px). At 16 the bands go
 * and the lean carries the picture. No solid.
 */
export default defineIcon({
  id: 'books',
  tier: 'standard',
  tags: ['library', 'bookshelf', 'reading', 'study', 'literature', 'collection'],
  category: 'files',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { t, b } = BOOK;
    const pair = polygon([
      [...p(LEFT.l, LEFT.t), s(2)],
      p(LEFT.r, LEFT.t),
      [...p(LEFT.r, t), s(2)],
      [...p(MID.r, t), s(2)],
      [...p(MID.r, b), s(2)],
      [...p(LEFT.l, b), s(2)],
    ]);
    const wall = line(p(LEFT.r, LEFT.t), p(LEFT.r, b));
    const lean = polygon(leanCorners().map((c) => [...p(...c), s(2)] as const));
    const min20 = { min: 20 } as const;
    const bands = [
      line(p(LEFT.l, LEFT.t + BAND), p(LEFT.r, LEFT.t + BAND), min20),
      line(p(LEFT.r, t + BAND), p(MID.r, t + BAND), min20),
      leanBand(ctx, LEAN.h - BAND, min20),
    ];
    return {
      upright: part([pair, wall]),
      leaning: part([lean], { origin: p(...leanCorners()[0]!) }),
      bands: part(bands),
    };
  },
});
