import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { strokeK } from './coin.ts';
import { CAP } from './dollar.ts';

/**
 * The yen sign on the currency family's cap box (UI units, centrelines): a Y whose arms leave the cap line 12 apart
 * and meet at (12, 11) in a soft joint (the nested reach 3.5), its stem running to the baseline, crossed low by
 * two bars 9 wide, a stroke of air under the joint: 14 and 17 at 24, 14 and 17.6 at 20, 14 and 18.5 at 16 (a stroke
 * of air between them).
 */
const JOINT = 11;

/** Currency-yen: the bare yen sign. A glyph: no solid. */
export default defineIcon({
  id: 'currency-yen',
  tier: 'standard',
  glyph: true,
  tags: ['jpy', 'yen', 'yuan', 'money', 'japan', 'currency'],
  category: 'finance',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const bars = k > 2 ? [14, 18.5] : [14, 14 + 2 * k];
    return {
      sign: part([
        polyline([p(6, CAP.t), [...p(12, JOINT), s(3.5)], p(18, CAP.t)]),
        line(p(12, JOINT), p(12, CAP.b)),
        ...bars.map((y) => line(p(7.5, y), p(16.5, y))),
      ]),
    };
  },
});
