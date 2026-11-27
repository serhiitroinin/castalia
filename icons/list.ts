import { defineIcon, dot, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { scaledCheck } from './check.ts';

/**
 * The list family's rows (UI units, centrelines): three rows 7 apart (y 5, 12, 19), each a marker in the left
 * column and an item line to x 20.75 (playlist's right edge), starting a stroke-and-a-half (16px) clear of
 * the marker. A row without a marker runs its line full width from 3.25. The 7 pitch leaves room for a small
 * stroked digit or check per row.
 */
export const LIST = { ys: [5, 12, 19], x0: 3.25, x1: 20.75 } as const;

/** Row markers: a dash (the plain list), a bullet dot, the row's number, a check, or none (full-width line). */
export type ListMarker = 'dash' | 'dot' | 'number' | 'check' | 'none';

/** Per marker: its centre x and where the item line starts. */
const SLOT: Record<Exclude<ListMarker, 'none'>, { mx: number; x: number }> = {
  dash: { mx: 4.75, x: 9.75 },
  dot: { mx: 4.75, x: 9 },
  number: { mx: 5, x: 10.5 },
  check: { mx: 5.25, x: 11.25 },
};

/** Bullet radius (ink): a touch over the stroke, so it reads as a bullet rather than a full stop. */
const BULLET = 1.4;

/** Digit box (UI units): 3.25 × 4 at 24 and Display, 3 × 3.5 at 20, 3 × 2.75 at 16, each a stroke clear of the next row's. */
const digitBox = ({ stroke, s }: Ctx) => {
  const k = stroke / s(1);
  return k > 2 ? { w: 3, h: 2.75 } : k > 1.6 ? { w: 3, h: 3.5 } : { w: 3.25, h: 4 };
};

const q = (v: number) => Math.round(v * 1e4) / 1e4;

/**
 * Path data (UI units) of a stroked digit 1, 2 or 3 centred on (`cx`, `cy`): the 1 is binary's flagged stem;
 * the 2 a half-round top running down to a flat foot; the 3 a flat top, a diagonal in to the waist and a round
 * lower bowl.
 */
export function digitD(ctx: Ctx, n: 1 | 2 | 3, cx: number, cy: number): string {
  const { w, h } = digitBox(ctx);
  const [l, r, t, b] = [cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2];
  if (n === 1) {
    const x = cx + 0.5;
    const f = Math.min(1.5, h / 2.5);
    return `M${q(x - f)} ${q(t + f)}L${q(x)} ${q(t)}V${q(b)}`;
  }
  if (n === 2) {
    const R = w / 2;
    return `M${q(l)} ${q(t + R)}A${q(R)} ${q(R)} 0 0 1 ${q(r)} ${q(t + R)}L${q(l)} ${q(b)}H${q(r)}`;
  }
  const waist = t + h * 0.4;
  const R = (b - waist) / 2;
  const a = (150 * Math.PI) / 180;
  const [ex, ey] = [cx + R * Math.cos(a), waist + R + R * Math.sin(a)];
  return `M${q(l)} ${q(t)}H${q(r)}L${q(cx)} ${q(waist)}A${q(R)} ${q(R)} 0 1 1 ${q(ex)} ${q(ey)}`;
}

/** Path data (UI units) of check.ts's check at 0.33 (5 × 3.6), centred on (`cx`, `cy`). */
function checkD(cx: number, cy: number): string {
  const [a, b, c] = scaledCheck(0.33).map(([x, y]) => [q(x - 12 + cx), q(y - 12 + cy)] as const);
  return `M${a![0]} ${a![1]}L${b![0]} ${b![1]}L${c![0]} ${c![1]}`;
}

/**
 * The list family: `markers` per row (one marker for all three, or one per row). The lines are one path and
 * the stroked markers another (dots stay dots), so every list stays inside the lean budget. Returns `markers`
 * (absent when every row is bare) and `lines` parts.
 */
export function listRows(ctx: Ctx, markers: ListMarker | readonly ListMarker[]) {
  const { p, s } = ctx;
  const ms: ListMarker[] = LIST.ys.map((_, i) => (typeof markers === 'string' ? markers : (markers[i] ?? 'none')));
  const dots: Element[] = [];
  let marks = '';
  let lines = '';
  LIST.ys.forEach((y, i) => {
    const m = ms[i]!;
    lines += `M${m === 'none' ? LIST.x0 : SLOT[m].x} ${y}H${LIST.x1}`;
    if (m === 'none') return;
    const { mx } = SLOT[m];
    if (m === 'dot') dots.push(dot(p(mx, y), s(BULLET)));
    else if (m === 'dash') marks += `M${LIST.x0} ${y}H${q(2 * mx - LIST.x0)}`;
    else if (m === 'number') marks += digitD(ctx, (i + 1) as 1 | 2 | 3, mx, y);
    else marks += checkD(mx, y);
  });
  const T = (d: string) => path(transformPath(d, { scale: s(1) }));
  const markEls = [...dots, ...(marks ? [T(marks)] : [])];
  return {
    ...(markEls.length ? { markers: part(markEls) } : {}),
    lines: part([T(lines)]),
  };
}

/** List: three item lines, each led by a short dash (bare lines would be the menu). A glyph: no solid. */
export default defineIcon({
  id: 'list',
  tier: 'lean',
  glyph: true,
  tags: ['items', 'rows', 'details', 'view', 'entries', 'index'],
  category: 'text-editing',
  parts: (ctx) => listRows(ctx, 'dash'),
});
