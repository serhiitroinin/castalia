import { defineIcon, part, path, roundedRect, transformPath, type Ctx } from '@castalia/dsl';

/** Letters the badges use. Each side is `stem` (a full-height straight vertical) or `open` (curve or line end). */
type Letter = 'H' | 'D' | 'G' | 'I' | 'F' | 'R';
type Side = 'stem' | 'open';

const n = (x: number): string => String(Math.round(x * 1000) / 1000);

/**
 * One letter as path data in UI units: top-left (x, t), cap height h, width w. Round letters are built
 * from quarter arcs (the set's soft corners), so only stems and bars are straight.
 */
function glyph(ch: Letter, x: number, t: number, h: number, w: number): string {
  const b = t + h;
  const r = x + w;
  switch (ch) {
    case 'H':
      return `M${n(x)} ${n(t)}V${n(b)}M${n(r)} ${n(t)}V${n(b)}M${n(x)} ${n(t + h / 2)}H${n(r)}`;
    case 'I':
      return `M${n(x)} ${n(t)}V${n(b)}`;
    case 'F':
      return `M${n(r)} ${n(t)}H${n(x)}V${n(b)}M${n(x)} ${n(t + h * 0.47)}H${n(x + w * 0.8)}`;
    case 'D': {
      // Stem plus a bowl whose corners are quarter arcs of radius w: no top or bottom bar.
      const q = Math.min(w, h / 2);
      return `M${n(x)} ${n(t)}V${n(b)}A${n(q)} ${n(q)} 0 0 0 ${n(r)} ${n(b - q)}V${n(t + q)}A${n(q)} ${n(q)} 0 0 0 ${n(x)} ${n(t)}Z`;
    }
    case 'G': {
      // A stadium open on the upper right: a flat top arm, the right side climbing from the lower bowl
      // to the middle, and the crossbar turning in from there to the centre.
      const q = w / 2;
      const m = t + h / 2;
      return (
        `M${n(r)} ${n(t)}H${n(x + q)}A${n(q)} ${n(q)} 0 0 0 ${n(x)} ${n(t + q)}V${n(b - q)}` +
        `A${n(q)} ${n(q)} 0 0 0 ${n(r)} ${n(b - q)}V${n(m)}H${n(x + q)}`
      );
    }
    case 'R': {
      // Stem, a round bowl (radius q, half the bowl's height) and a leg from the bowl's foot.
      const q = w - 0.5;
      return `M${n(x)} ${n(b)}V${n(t)}H${n(r - q)}A${n(q)} ${n(q)} 0 0 1 ${n(r - q)} ${n(t + 2 * q)}H${n(x)}M${n(r - q)} ${n(t + 2 * q)}L${n(r)} ${n(b)}`;
    }
  }
}

const sides: Record<Letter, readonly [Side, Side]> = {
  H: ['stem', 'stem'],
  D: ['stem', 'open'],
  G: ['stem', 'stem'],
  I: ['stem', 'stem'],
  F: ['stem', 'open'],
  R: ['stem', 'open'],
};

/** Letter widths per cap height h and stroke u (UI units): stems two strokes apart, counters a stroke wide. */
function widthOf(ch: Letter, h: number, u: number): number {
  switch (ch) {
    case 'H':
      return Math.max(2 * u, h * 0.42);
    case 'D':
      return Math.max(u + 24 / (u > 2 ? 16 : u > 1.6 ? 20 : 24) + 0.25, h / 2);
    case 'G':
      return Math.max(2 * u, h * 0.72);
    case 'I':
      return 0;
    case 'F':
      return Math.max(1.25 * u, h * 0.36);
    case 'R':
      return Math.max(u, h * 0.27) + 0.5;
  }
}

/** Boxes: square-check's 18 square, or the 20 × 14 landscape box for a word the square can't hold. */
const BOXES = { square: { x: 3, y: 3, w: 18, h: 18 }, wide: { x: 2, y: 5, w: 20, h: 14 } } as const;

/**
 * Lay out a word in stroked capitals centred on 12. Spacing follows the gap rules at the active size:
 * two strokes between facing stems (a stroke of ink gap), a stroke plus one clear pixel elsewhere, plus
 * a quarter unit of slack for pixel snapping. Returns the cap height and the left edge, or null when the
 * word can't fit `room` units at a cap height of at least 6.
 */
function layout(word: readonly Letter[], u: number, clear: number, room: (first: Side, last: Side) => number, hMax: number) {
  const gap = (a: Side, b: Side): number => (a === 'stem' && b === 'stem' ? 2 * u : u + clear) + 0.25;
  for (let h = hMax; h >= 5; h -= 0.25) {
    const widths = word.map((ch) => widthOf(ch, h, u));
    const gaps = word.slice(1).map((ch, i) => gap(sides[word[i]!][1], sides[ch][0]));
    const total = widths.reduce((a, w) => a + w, 0) + gaps.reduce((a, g) => a + g, 0);
    if (total <= room(sides[word[0]!][0], sides[word[word.length - 1]!][1])) return { h, widths, gaps, total };
  }
  return null;
}

/**
 * A word in stroked capitals, in a rounded box where the box can hold it at the active size. The box
 * keeps two strokes from a facing stem and a stroke plus a clear pixel from anything else; when no cap
 * height of 6 or more fits, the box drops and the letters stand alone, up to 10 tall.
 */
export function letterBadge({ p, s, stroke }: Ctx, word: readonly Letter[], shape: keyof typeof BOXES) {
  const u = stroke / s(1);
  const px = u > 2 ? 16 : u > 1.6 ? 20 : 24;
  const clear = 24 / px;
  const box = BOXES[shape];
  const margin = (side: Side): number => (side === 'stem' ? 2 * u : u + clear) + 0.25;
  const boxed = layout(word, u, clear, (a, b) => box.w - margin(a) - margin(b), 9);
  const fit = boxed ?? layout(word, u, clear, () => 20, 10)!;
  const first = sides[word[0]!][0];
  const last = sides[word[word.length - 1]!][1];
  // Boxed: centre between the box margins (a stem wants more room than an open side). Bare: centre on 12.
  let x = boxed ? box.x + margin(first) + (box.w - margin(first) - margin(last) - fit.total) / 2 : 12 - fit.total / 2;
  const t = 12 - fit.h / 2;
  const d = word.map((ch, i) => {
    const g = glyph(ch, x, t, fit.h, fit.widths[i]!);
    x += fit.widths[i]! + (fit.gaps[i] ?? 0);
    return g;
  });
  return {
    ...(boxed ? { box: part([roundedRect(...p(box.x, box.y), s(box.w), s(box.h), s(5))]) } : {}),
    letters: part(d.map((g) => path(transformPath(g, { scale: s(1) })))),
  };
}

/**
 * HD: stroked H and D in the 18 squircle box (square-check's) at 20 and 24. At 16 two letters can't clear
 * the box by a stroke, so they stand alone, taller. No solid: a format label, not a state.
 */
export default defineIcon({
  id: 'hd',
  tier: 'standard',
  tags: ['high definition', 'video', 'quality', 'resolution', '1080p', 'tv'],
  category: 'media',
  parts: (ctx) => letterBadge(ctx, ['H', 'D'], 'square'),
});
