import { defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';

/**
 * Shared construction for the twelve zodiac glyphs (♈–♓), drawn as bare strokes with no ring. Every glyph is
 * authored as path data in UI units (centrelines) on one cap box, so the set reads as a family: ink from
 * `ZODIAC.top` to `ZODIAC.bottom`, no wider than `ZODIAC.left`–`ZODIAC.right`. A glyph: no solid.
 */
export const ZODIAC = { top: 4.5, bottom: 19.5, left: 4.5, right: 19.5 } as const;

/** Numbers printed into path data (4 decimals, no float noise). */
export const f = (n: number): string => String(+n.toFixed(4));

/** Point on a circle about (cx, cy), angle in degrees (0° east, clockwise on screen). */
export const onCircle = (cx: number, cy: number, r: number, deg: number): [number, number] => {
  const t = (deg * Math.PI) / 180;
  return [+(cx + r * Math.cos(t)).toFixed(4), +(cy + r * Math.sin(t)).toFixed(4)];
};

/**
 * The "m" of virgo and scorpio: `legs` upright strokes `gap` apart from x = `x0`, joined over the top by round
 * humps (half circles of radius gap / 2) whose crowns sit on the cap line. The first leg starts with a short
 * lead-in curl from the left, like a written m. Returns path data that ends at the top of the last leg, where
 * each sign continues with its own tail.
 */
export const M = { x0: 5, gap: 4.75, legs: 3, lead: 1 } as const;
export function mHumps(bottom: number): string {
  const { x0, gap, legs, lead } = M;
  const r = gap / 2;
  const shoulder = ZODIAC.top + r;
  let d = `M${f(x0 - lead)} ${f(shoulder - 0.5)}Q${f(x0)} ${f(shoulder - 1)} ${f(x0)} ${f(shoulder + 0.5)}V${f(bottom)}`;
  for (let i = 0; i < legs - 1; i++) {
    const x = x0 + i * gap;
    d += `M${f(x)} ${f(shoulder)}A${f(r)} ${f(r)} 0 0 1 ${f(x + gap)} ${f(shoulder)}`;
    if (i < legs - 2) d += `V${f(bottom)}`;
  }
  return d;
}
/** x of the m's last leg. */
export const mLastLeg = (): number => M.x0 + (M.legs - 1) * M.gap;

/**
 * Aquarius' wave: a zigzag of `peaks` crests from x0 to x1 about the line y, `amp` above and below, drawn as
 * one smooth run of quadratic-joined segments so every turn is soft rather than a sharp chevron.
 */
export function wave(y: number, x0: number, x1: number, amp: number, peaks: number): string {
  const n = peaks * 2;
  const step = (x1 - x0) / n;
  // Straight flanks with rounded turns: each turn is a quadratic through the zigzag vertex.
  const vx = (i: number) => x0 + i * step;
  const vy = (i: number) => (i % 2 === 0 ? y + amp : y - amp);
  const k = 0.42; // how far along each flank the turn begins
  let d = `M${f(vx(0))} ${f(vy(0))}`;
  for (let i = 1; i < n; i++) {
    const [ax, ay] = [vx(i - 1) + (vx(i) - vx(i - 1)) * (1 - k), vy(i - 1) + (vy(i) - vy(i - 1)) * (1 - k)];
    const [bx, by] = [vx(i) + (vx(i + 1) - vx(i)) * k, vy(i) + (vy(i + 1) - vy(i)) * k];
    d += `L${f(ax)} ${f(ay)}Q${f(vx(i))} ${f(vy(i))} ${f(bx)} ${f(by)}`;
  }
  d += `L${f(vx(n))} ${f(vy(n))}`;
  return d;
}

/** An open arrowhead at (tx, ty) pointing along `deg` (0° east, clockwise on screen), wings `wing` long. */
export function arrowhead(tx: number, ty: number, deg: number, wing: number, spread = 45): string {
  const [ax, ay] = onCircle(tx, ty, wing, deg + 180 - spread);
  const [bx, by] = onCircle(tx, ty, wing, deg + 180 + spread);
  return `M${f(ax)} ${f(ay)}L${f(tx)} ${f(ty)}L${f(bx)} ${f(by)}`;
}

/** Path data in UI units → one glyph element at the active size. */
export const strokes = ({ s }: Ctx, d: string): Element => path(transformPath(d, { scale: s(1) }));

/** Common tags every sign carries (plus its own). */
const BASE_TAGS = ['zodiac', 'astrology', 'horoscope', 'star sign'] as const;

/** Define one zodiac glyph from its path data. */
export function zodiacIcon(id: string, extraTags: readonly string[], draw: (ctx: Ctx) => string | readonly string[]) {
  return defineIcon({
    id,
    tier: 'standard',
    glyph: true,
    tags: [...BASE_TAGS, ...extraTags],
    category: 'communication',
    parts: (ctx) => {
      const d = draw(ctx);
      const ds = typeof d === 'string' ? [d] : d;
      return { sign: part(ds.map((x) => strokes(ctx, x)), { origin: ctx.p(12, 12) }) };
    },
  });
}
