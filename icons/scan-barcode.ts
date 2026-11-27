import { defineIcon, line, part } from '@castalia/dsl';
import { cornersPart } from './scan.ts';

/**
 * Scan-barcode: scan's brackets around three barcode bars 4.5 apart, y 8–16 (the middle one longer), all the
 * detail budget allows next to four brackets. No solid.
 */
export default defineIcon({
  id: 'scan-barcode',
  tier: 'standard',
  tags: ['barcode', 'scanner', 'product', 'code', 'checkout', 'inventory'],
  category: 'security',
  parts: (ctx) => {
    const { p } = ctx;
    return {
      corners: cornersPart(ctx),
      bars: part([line(p(7.5, 8.5), p(7.5, 15.5)), line(p(12, 7.5), p(12, 16.5)), line(p(16.5, 8.5), p(16.5, 15.5))], {
        origin: p(12, 12),
      }),
    };
  },
});
