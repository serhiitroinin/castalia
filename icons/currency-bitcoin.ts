import { defineIcon, line, part } from '@castalia/dsl';
import { CAP, STUB } from './dollar.ts';
import { letterB, type BShape } from './letter-b.ts';

/**
 * Letter-b's stroked B on the currency family's cap box (stem at 7, bowls out to 15.75 and 17, waist just above the
 * middle), with the bitcoin sign's two stubs above and below it: 4.5 apart (a stroke of air at 16), each running
 * `STUB` past the cap line and the baseline, as the dollar's bar does.
 */
const B: BShape = { x: 7, t: CAP.t, b: CAP.b, top: 15.75, bottom: 17, waist: 11.75 };
const STUBS = [9.25, 13.75] as const;

/** Currency-bitcoin: the bare bitcoin sign. A glyph: no solid. */
export default defineIcon({
  id: 'currency-bitcoin',
  tier: 'standard',
  glyph: true,
  tags: ['btc', 'bitcoin', 'crypto', 'cryptocurrency', 'blockchain', 'currency'],
  category: 'finance',
  parts: (ctx) => {
    const { p } = ctx;
    return {
      letter: part([letterB(ctx, B)]),
      stubs: part(STUBS.flatMap((x) => [line(p(x, CAP.t - STUB), p(x, CAP.t)), line(p(x, CAP.b), p(x, CAP.b + STUB))])),
    };
  },
});
