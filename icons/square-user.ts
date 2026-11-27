import { circle, defineIcon, part, path, type Ctx, type Element } from '@castalia/dsl';
import { arrowBox } from './square-arrow-right.ts';

/** Stroke in 24-unit space (2.25 at 16, 1.8 at 20, 1.5 at 24). */
export const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The squircle floor's height (centreline, UI units) at `x` for a box whose bottom-left corner is (`l`, `b`)
 * with squircle `reach` (handles 0.8): the corner's curve left of `l + reach`, flat beyond. Mirror it for the
 * right side.
 */
export function squircleFloor(l: number, b: number, reach: number, x: number): number {
  if (x >= l + reach) return b;
  const k = 0.2 * reach;
  // Bezier (l, b-r) → (l, b-k) → (l+k, b) → (l+r, b): solve x(t) by bisection.
  const bx = (t: number) => 3 * (1 - t) * t * t * k + t ** 3 * reach;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const t = (lo + hi) / 2;
    if (bx(t) < x - l) lo = t;
    else hi = t;
  }
  const t = (lo + hi) / 2;
  const u = 1 - t;
  return u ** 3 * (b - reach) + 3 * u * u * t * (b - k) + 3 * u * t * t * b + t ** 3 * b;
}

export interface BustSpec {
  /** Centre line of the bust (UI x). */
  readonly cx: number;
  /** Head radius, shoulder half-width and shoulder rise (crown above the feet), UI units. */
  readonly hr: number;
  readonly w: number;
  readonly rise: number;
  /** Where the shoulders' ends land: y of the left and right foot (they may stand on a curve). */
  readonly feet: number;
  readonly feetL?: number;
  readonly feetR?: number;
}

/**
 * user's person (head and open rounded shoulders, user.ts's handle proportions: the sides lift 0.575 of the rise
 * and the crown's handle pulls 0.557 of the half width in; squarer at 16, as user.ts) at any size: shoulders
 * `w` either side of `cx` rising `rise` above `feet`, the head a stroke of ink above their crown. Shared by
 * square-user, id-card and shield-user.
 */
export function bust(ctx: Ctx, b: BustSpec): { head: Element; body: Element } {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const { cx, hr, w, rise, feet } = b;
  const fl = b.feetL ?? feet;
  const fr = b.feetR ?? feet;
  const crown = feet - rise;
  const hc = crown - 2 * k - hr;
  const [lift, pull] = k > 2 ? [0.65, 0.4] : [0.575, 0.443];
  const P = (x: number, y: number): string => p(x, y).map((n) => +n.toFixed(4)).join(' ');
  const d =
    `M${P(cx - w, fl)}C${P(cx - w, feet - lift * rise)} ${P(cx - w + pull * w, crown)} ${P(cx, crown)}` +
    `S${P(cx + w, feet - lift * rise)} ${P(cx + w, fr)}`;
  return { head: circle(p(cx, hc), s(hr)), body: path(d) };
}

/** The bust in square's box (UI units) per size: head radius, half width, rise. */
const SPEC = (k: number) =>
  k > 2 ? { hr: 2.625, w: 5, rise: 4.25 } : k > 1.6 ? { hr: 3, w: 5.25, rise: 4.5 } : { hr: 3.25, w: 5.5, rise: 4.75 };

/**
 * Square-user: square's box (3–21, reach 5) with user's person standing on its floor like a portrait in its
 * frame (as file-user), the shoulders' ends following the corners' curve. No solid.
 */
export default defineIcon({
  id: 'square-user',
  tier: 'lean',
  tags: ['profile', 'account', 'avatar', 'person', 'member', 'contact'],
  category: 'people',
  parts: (ctx) => {
    const { hr, w, rise } = SPEC(strokeK(ctx));
    const feetY = squircleFloor(3, 21, 5, 12 - w);
    const { head, body } = bust(ctx, { cx: 12, hr, w, rise, feet: 21, feetL: feetY, feetR: feetY });
    return { box: arrowBox(ctx), person: part([head, body] as Element[]) };
  },
});
