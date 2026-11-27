import { circle, defineIcon, line, part, path, type Ctx, type Element } from '@castalia/dsl';
import { LANDSCAPE, landscapeFrame } from './rectangle.ts';

/** Stroke in 24-unit space (2.25 at 16, 1.8 at 20, 1.5 at 24). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The bust (UI units) on the card's left, standing on its floor like a portrait in a frame (as file-user):
 * shoulders `w` either side of `cx`, `rise` tall, their ends on the floor; the head a stroke of ink above
 * them and below the card's top. At 16 the bust shrinks so the text lines keep some length; its feet
 * follow the corner's curve (`floorY`) where they reach it.
 */
const BUST: Record<16 | 20 | 24, { cx: number; w: number; rise: number; hr: number }> = {
  24: { cx: 8.75, w: 3.5, rise: 4, hr: 2 },
  20: { cx: 8.75, w: 3.5, rise: 3.5, hr: 1.75 },
  16: { cx: 8.25, w: 2.5, rise: 2.75, hr: 1.5 },
};
const px = (k: number): 16 | 20 | 24 => (k > 2 ? 16 : k > 1.6 ? 20 : 24);

/**
 * The card's floor (centreline) at `x`: the bottom-left squircle corner (reach 5, handles 0.8) left of
 * x 7.75, flat beyond.
 */
function floorY(x: number): number {
  const { x: l, y, h } = LANDSCAPE;
  const b = y + h;
  if (x >= l + 5) return b;
  // Bezier (l, b-5) → (l, b-1) → (l+1, b) → (l+5, b); x(t) = l + 3(1-t)t² + 5t³, solved by bisection.
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const t = (lo + hi) / 2;
    if (3 * (1 - t) * t * t + 5 * t ** 3 < x - l) lo = t;
    else hi = t;
  }
  const t = (lo + hi) / 2;
  const u = 1 - t;
  return u ** 3 * (b - 5) + 3 * u * u * t * (b - 1) + 3 * u * t * t * b + t ** 3 * b;
}

function bust(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const { cx, w, rise, hr } = BUST[px(k)];
  const feet = LANDSCAPE.y + LANDSCAPE.h;
  const crown = feet - rise;
  const hc = crown - 2 * k - hr;
  const P = (x: number, y: number): string => p(x, y).map((n) => +n.toFixed(4)).join(' ');
  const d = `M${P(cx - w, floorY(cx - w))}C${P(cx - w, feet - 0.6 * rise)} ${P(cx - 0.55 * w, crown)} ${P(cx, crown)}S${P(cx + w, feet - 0.6 * rise)} ${P(cx + w, feet)}`;
  return [circle(p(cx, hc), s(hr)), path(d)];
}

/**
 * Two text lines right of the bust, a stroke of ink clear of the head and the card's right side: the upper
 * one level with the head, the lower one short (full at 16), above the shoulders' crown.
 */
function text(ctx: Ctx): Element[] {
  const { p } = ctx;
  const k = strokeK(ctx);
  const { cx, hr, rise } = BUST[px(k)];
  const feet = LANDSCAPE.y + LANDSCAPE.h;
  const hc = feet - rise - 2 * k - hr;
  const x0 = cx + hr + 2 * k;
  const x1 = LANDSCAPE.x + LANDSCAPE.w - 2 * k;
  // 16: half a unit up, so the lower line keeps a stroke of ink above the floor; both lines run full (already short).
  const y0 = k > 2 ? hc - 0.5 : hc;
  const y1 = y0 + 2 * k + (k > 2 ? 0 : 0.5);
  return [line(p(x0, y0), p(x1, y0)), line(p(x0, y1), p(k > 2 ? x1 : x0 + (x1 - x0) * 0.6, y1))];
}

/**
 * Contact: rectangle's landscape card with a person's bust on the left, standing on the card's floor, and
 * two text lines (name, detail) on the right. A contact card. No solid.
 */
export default defineIcon({
  id: 'contact',
  tier: 'standard',
  tags: ['card', 'person', 'profile', 'vcard', 'business card', 'details'],
  category: 'people',
  parts: (ctx) => ({
    card: part(landscapeFrame(ctx).elements as Element[]),
    person: part(bust(ctx)),
    text: part(text(ctx)),
  }),
});
