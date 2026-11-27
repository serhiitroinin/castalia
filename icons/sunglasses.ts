import { defineIcon, line, part, path, transformPath, type Ctx } from '@castalia/dsl';

/**
 * Sunglasses (UI units, centrelines), on eyeglasses' frame: the same span (2.5–21.5), the same gap between the
 * lenses (4, 4.5 at 16) and the same temples running up from the outer tops to (4.75, 4.5) / (19.25, 4.5). The
 * lenses are deeper (10.5–18, 10.25–18.5 at 16) with a flat top and a round bottom, and a straight
 * brow bar joins their tops where eyeglasses arch a bridge. The lenses are filled: outline icons have no fills, so
 * each is packed with concentric rings two thirds of a stroke apart (as circle-half's fill), which overlap
 * into solid ink.
 */
const FRAME = { l: 2.5, span: 19, temple: [4.75, 4.5] as const } as const;
const LENS = { t: 10.5, b: 18, gap: 4, t16: 10.25, b16: 18.5, gap16: 4.5 } as const;

const n = (v: number): string => String(Math.round(v * 1e4) / 1e4);

/** The lens outline about (`cx`, `cy`), half-width `a`, half-height `b`: a near-flat top, square-ish upper corners, a round bottom. */
function lensRing(cx: number, cy: number, a: number, b: number): string {
  const P = (x: number, y: number): string => `${n(cx + x)} ${n(cy + y)}`;
  return (
    `M${P(0, -b)}C${P(0.85 * a, -b)} ${P(a, -0.85 * b)} ${P(a, -0.3 * b)}` +
    `C${P(a, 0.55 * b)} ${P(0.6 * a, b)} ${P(0, b)}` +
    `C${P(-0.6 * a, b)} ${P(-a, 0.55 * b)} ${P(-a, -0.3 * b)}` +
    `C${P(-a, -0.85 * b)} ${P(-0.85 * a, -b)} ${P(0, -b)}Z`
  );
}

/**
 * One filled lens from x `l`, `w` wide, `t`–`b`: the outline and, inside it, the same ring stepped in by `step` on
 * every side until it closes (concentric, as circle-half's half arcs), as one path's data. All curves, so the rings
 * that overlap into the fill are not parallel straight strokes.
 */
function lensD(l: number, w: number, t: number, b: number, step: number): string {
  const [cx, cy, a, h] = [l + w / 2, (t + b) / 2, w / 2, (b - t) / 2];
  const rings: string[] = [];
  for (let i = 0; h - i * step > 0.05; i++) rings.push(lensRing(cx, cy, a - i * step, h - i * step));
  return rings.join('');
}

/**
 * Sunglasses: eyeglasses' frame with dark lenses, flat on top and round below, under a straight brow bar.
 * The filled lenses already carry the selected look, so no solid. No motion.
 */
export default defineIcon({
  id: 'sunglasses',
  tier: 'standard',
  tags: ['shades', 'sun', 'summer', 'eyewear', 'cool', 'beach'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    const small = k > 2;
    const [t, b, gap] = small ? [LENS.t16, LENS.b16, LENS.gap16] : [LENS.t, LENS.b, LENS.gap];
    const { l, span, temple } = FRAME;
    const w = (span - gap) / 2;
    const r2 = 12 + gap / 2;
    const step = (2 / 3) * k;
    const P = (d: string) => path(transformPath(d, { scale: s(1) }));
    return {
      lenses: part([P(lensD(l, w, t, b, step)), P(lensD(r2, w, t, b, step))]),
      bridge: part([line(p(l + 0.7 * w, t), p(r2 + 0.3 * w, t))]),
      temples: part([line(p(l + 0.75, t + 0.25), p(...temple)), line(p(l + span - 0.75, t + 0.25), p(24 - temple[0], temple[1]))]),
    };
  },
});
