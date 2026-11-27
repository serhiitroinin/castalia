import { circle, defineIcon, part, path, polygon, transformPath, type Ctx } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/** The box's corners (UI units, handle centres): 4.5–19.5 square. */
const LO = 4.5;
const HI = 19.5;

/**
 * Bounding-box (UI units, centrelines): a square selection box with a grab handle on each corner, a small square
 * (side 4, 4.5 at 16 so its counter stays open) with joint corners (reach 1.2), and between the handles one dash
 * per side, a stroke of ink clear of the handles at each end: the dashed edge of a transform box. Inside it sits
 * the object it bounds, a circle centred in the box and a stroke of ink inside the dashes (r 4.5 at 24, 3.9 at 20,
 * 3 at 16), so the picture reads as a box drawn round a shape. No solid.
 */
export default defineIcon({
  id: 'bounding-box',
  tier: 'standard',
  tags: ['selection', 'transform', 'resize', 'handles', 'bounds', 'frame'],
  category: 'design',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const half = k > 2 ? 2.25 : 2;
    const handle = (x: number, y: number) =>
      polygon([
        [...p(x - half, y - half), s(1.2)],
        [...p(x + half, y - half), s(1.2)],
        [...p(x + half, y + half), s(1.2)],
        [...p(x - half, y + half), s(1.2)],
      ]);
    const a = LO + half + 2 * k;
    const b = HI - half - 2 * k;
    const edges = `M${a} ${LO}H${b}M${HI} ${a}V${b}M${b} ${HI}H${a}M${LO} ${b}V${a}`;
    return {
      edges: part([path(transformPath(edges, { scale: s(1) }))]),
      handles: part([handle(LO, LO), handle(HI, LO), handle(HI, HI), handle(LO, HI)]),
      shape: part([circle(p(12, 12), s((HI - LO) / 2 - 2 * k))]),
    };
  },
});
