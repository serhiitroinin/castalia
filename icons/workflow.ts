import { defineIcon, part, polyline, roundedRect, type Ctx } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';

/** Stroke in 24-unit space is 2.25 at 16px. */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * Two steps (UI units, centrelines): squircle boxes 6 square (reach 2, as boxes.ts's parcels), one in the
 * top-left corner of the live area and one in the bottom-right. The link leaves the first box's floor, bends
 * (reach 2) and runs right to an arrow-right head (wings 2.5) that stops two strokes short of the second box.
 */
const BOX = 6;
const REACH = 2;
const LO = 2.75;
const HI = 21.25 - BOX;

/** Workflow: one step leading to the next by an elbow arrow. No solid. */
export default defineIcon({
  id: 'workflow',
  tier: 'standard',
  tags: ['flow', 'process', 'automation', 'steps', 'diagram', 'sequence'],
  category: 'dev',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    const x = LO + BOX / 2;
    const y = HI + BOX / 2;
    const tip = HI - 2 * k;
    const wing = is16(ctx) ? 2.25 : 2.5;
    const [, head] = arrowBetween(ctx, [x, y], [tip, y], wing);
    return {
      from: part([roundedRect(...p(LO, LO), s(BOX), s(BOX), s(REACH))]),
      link: part([polyline([p(x, LO + BOX), [...p(x, y), s(2)], p(tip - 0.5, y)]), head!]),
      to: part([roundedRect(...p(HI, HI), s(BOX), s(BOX), s(REACH))]),
    };
  },
});
