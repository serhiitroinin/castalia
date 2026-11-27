import { defineIcon, line, part, path, polygon, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';

/** Which way the guide runs: 'vertical' is a guide down the left / right / centre, 'horizontal' one across. */
export type GuideAxis = 'vertical' | 'horizontal';
/** Where the boxes snap: the start edge (left / top), the end edge (right / bottom) or the centre axis. */
export type Anchor = 'start' | 'end' | 'center';

/**
 * The object-alignment family (UI units), written for a vertical guide: u runs across the guide (x), v along it (y).
 * The guide sits at u 3.25 (playlist's row start) and runs v 2.5–21.5. Boxes are tabs growing out of the guide:
 * the guide is their fourth side, so they keep square joins there and squircle corners (reach 2) on the free end.
 * Two rows, 5 deep (a 2.75 counter at 16), 4.5 apart (a stroke of gap at 16), centred on 12.
 */
export const ALIGN = {
  edge: 3.25,
  lo: 2.5,
  hi: 21.5,
  reach: 2,
  rows: [
    [4.75, 9.75],
    [14.25, 19.25],
  ],
  /** Tab reach out of the guide: the long one to the far live edge, the short one a little past half. */
  long: 17.5,
  short: 10,
} as const;

/** Map (u, v) written for a vertical guide on the left to the real axis and side. */
export function alignFrame({ p }: Ctx, axis: GuideAxis, mirror = false) {
  return (u: number, v: number): Vec => {
    const uu = mirror ? 24 - u : u;
    return axis === 'vertical' ? p(uu, v) : p(v, uu);
  };
}

type Pt = (u: number, v: number) => Vec;

/** A tab: open on the guide at `at`, out to `out`, spanning v0–v1, squircle corners on the free end. */
export function tab({ s }: Ctx, pt: Pt, at: number, out: number, v0: number, v1: number): Element {
  const R = s(ALIGN.reach);
  return polyline([pt(at, v0), [...pt(out, v0), R], [...pt(out, v1), R], pt(at, v1)]);
}

/** A closed squircle box u0–u1 × v0–v1 (for boxes the guide passes through or stands clear of). */
export function box({ s }: Ctx, pt: Pt, u0: number, u1: number, v0: number, v1: number): Element {
  const R = s(ALIGN.reach);
  return polygon([
    [...pt(u0, v0), R],
    [...pt(u1, v0), R],
    [...pt(u1, v1), R],
    [...pt(u0, v1), R],
  ]);
}

/**
 * Two boxes of different lengths snapped to one guide. 'start' / 'end': the guide at the edge, tabs growing from it.
 * 'center': the guide on the centre axis, drawn only between and beyond the boxes (never through a counter),
 * the boxes centred on it.
 */
export function alignedBoxes(ctx: Ctx, axis: GuideAxis, anchor: Anchor) {
  const { edge, lo, hi, rows, long, short } = ALIGN;
  const [[a0, a1], [b0, b1]] = rows;
  if (anchor === 'center') {
    const pt = alignFrame(ctx, axis);
    const half = [long / 2, (short - 1) / 2];
    return {
      boxes: part([box(ctx, pt, 12 - half[0]!, 12 + half[0]!, a0, a1), box(ctx, pt, 12 - half[1]!, 12 + half[1]!, b0, b1)]),
      // One path of three runs, so the pair stays a lean icon's four elements.
      guide: part([path([[lo, a0], [a1, b0], [b1, hi]].map(([v0, v1]) => `M${pt(12, v0!).join(' ')} L${pt(12, v1!).join(' ')}`).join(' '))]),
    };
  }
  const pt = alignFrame(ctx, axis, anchor === 'end');
  return {
    boxes: part([tab(ctx, pt, edge, edge + long, a0, a1), tab(ctx, pt, edge, edge + short, b0, b1)]),
    guide: part([line(pt(edge, lo), pt(edge, hi))]),
  };
}

/**
 * Distribution: guides at both ends (vertical guides for the horizontal variants). 'between': one tab on each guide, staggered (one high, one low),
 * 5 wide, of different lengths. 'around': one box centred with an equal gap to each guide (two would leave no
 * stroke of gap at 16).
 */
export function spacedBoxes(ctx: Ctx, axis: GuideAxis, mode: 'between' | 'around') {
  const { edge, lo, hi } = ALIGN;
  const pt = alignFrame(ctx, axis);
  const guide = part([line(pt(edge, lo), pt(edge, hi)), line(pt(24 - edge, lo), pt(24 - edge, hi))]);
  const w = 5;
  const boxes =
    mode === 'between'
      ? part([tab(ctx, pt, edge, edge + w, 4.5, 16), tab(ctx, pt, 24 - edge, 24 - edge - w, 10, 19.5)])
      : part([box(ctx, pt, 8.5, 15.5, 6, 18)]);
  return { boxes, guide };
}

/** Align start vertical: two tabs, long over short, growing from a guide down the left edge. Outline only. */
export default defineIcon({
  id: 'align-start-vertical',
  tier: 'lean',
  tags: ['align', 'left', 'left edge', 'layout', 'flex', 'items'],
  category: 'text-editing',
  parts: (ctx) => alignedBoxes(ctx, 'vertical', 'start'),
});
