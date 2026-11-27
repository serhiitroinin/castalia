import { defineIcon, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { BAR } from './chart-column.ts';
import { axes, PLOT } from './chart-trend.ts';

/**
 * Two candles in the chart family's frame (UI units, centrelines). Each is a body of the family's bar width (4.5,
 * tops and feet at the bar reach 2) with a wick above and below it. Bodies sit 4.5 apart, a 16px stroke of air:
 * the first starts at the plot's left, the second ends a quarter short of the live area. The data keeps to the
 * plot's ceiling and base like every chart: a lower candle on the left, a higher one on the right, a rising market.
 */
interface Candle {
  readonly x: number;
  readonly high: number;
  readonly top: number;
  readonly bottom: number;
  readonly low: number;
}

const CANDLES: readonly Candle[] = [
  { x: PLOT.left + BAR.width / 2, high: 8, top: 10, bottom: 14.5, low: PLOT.base },
  { x: PLOT.left + 2 * BAR.width + BAR.width / 2, high: PLOT.top, top: 6, bottom: 10.5, low: 13 },
];

function candle({ p, s }: Ctx, { x, high, top, bottom, low }: Candle): Element[] {
  const half = BAR.width / 2;
  return [
    line(p(x, high), p(x, top)),
    roundedRect(...p(x - half, top), s(BAR.width), s(bottom - top), s(BAR.reach)),
    line(p(x, bottom), p(x, low)),
  ];
}

/** Chart-candlestick: the family frame with two candles stepping up. No solid. */
export default defineIcon({
  id: 'chart-candlestick',
  tier: 'standard',
  tags: ['candlestick', 'trading', 'stocks', 'market', 'price', 'finance'],
  category: 'finance',
  parts: (ctx) => ({
    axes: part([axes(ctx)]),
    candles: part(CANDLES.flatMap((c) => candle(ctx, c))),
  }),
});
