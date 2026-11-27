import { defineIcon, elementGeometry, geometry as G, line, part, path, roundedRect, type Ctx, type Element } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The cards (UI units, centrelines). The front card is portrait, x 2.5 to 16.5 (16 at 16px), y 3–21, at the
 * container reach 3.5. The card behind is shorter (y 6–18) and shows only its right edge at x 20.75, the rest
 * hidden behind the front card and cut back a stroke of ink from it.
 */
const FRONT = { l: 2.5, t: 3, b: 21, r: 3.5 } as const;
const BACK = { r: 21, t: 6, b: 18, reach: 2 } as const;
/** At 16 the content needs a stroke of air all round: the front card grows to y 2.75–21.25, the back edge to x 21. */
const frame = (k: number) =>
  k > 2 ? { right: 16.25, t: 2.75, b: 21.25, back: 21.25 } : { right: 15.5, t: FRONT.t, b: FRONT.b, back: BACK.r };

/**
 * The front card's content (UI units): an image block across its top (reach 1.2) and lines of text under it, the
 * last short. Each keeps a stroke of ink clear of the card and of the others; 16 keeps one line under a smaller
 * block.
 */
function content(ctx: Ctx, right: number): Element[] {
  const { p, s, solid } = ctx;
  const k = strokeK(ctx);
  const opts = { knock: solid };
  const l = FRONT.l + 2 * k + (k > 2 ? 0 : 0.25);
  const r = right - 2 * k - (k > 2 ? 0 : 0.25);
  const block = (t: number, b: number) => roundedRect(...p(l, t), s(r - l), s(b - t), s(1.2), opts);
  const text = (y: number, r2 = r) => line(p(l, y), p(r2, y), opts);
  if (k > 2) return [block(7.25, 11.75), text(16.5)];
  if (k > 1.6) return [block(6.75, 10.25), text(14), text(17.5, l + (r - l) * 0.6)];
  return [block(6, 11.25), text(14.5), text(17.75, l + (r - l) * 0.6)];
}

/**
 * Cards: a content card in front of another. The front card carries an image block and text lines, the card
 * behind peeks out along its right side only. Unlike layers (stacked sheets) and copy (two outlines offset on a
 * diagonal), there is one card to read and one edge behind it. Solid: the front card filled, its content cut out.
 */
export default defineIcon({
  id: 'cards',
  tier: 'standard',
  tags: ['card', 'stack', 'deck', 'collection', 'layers', 'slides'],
  category: 'design',
  solid: true,
  parts: (ctx) => {
    const { p, s, stroke, grid } = ctx;
    const k = strokeK(ctx);
    const { right, t, b, back: backR } = frame(k);
    const front = roundedRect(...p(FRONT.l, t), s(right - FRONT.l), s(b - t), s(FRONT.r), { fill: true });
    const back = roundedRect(...p(FRONT.l, BACK.t), s(backR - FRONT.l), s(BACK.b - BACK.t), s(BACK.reach));
    // Hidden behind the front card: keep what lies a stroke of ink right of its right edge.
    const cutX = p(right, 0)[0] + 2 * stroke;
    const kept = elementGeometry(back, grid).flatMap((sp) => G.removeIntervals(sp, G.insideIntervals(sp, (q) => q[0] < cutX)));
    return {
      back: part([path(G.subpathsToD(kept))]),
      front: part([front, ...content(ctx, right)]),
    };
  },
});
