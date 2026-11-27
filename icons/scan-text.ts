import { defineIcon, line, part } from '@castalia/dsl';
import { cornersPart } from './scan.ts';

/** Scan-text: scan's brackets around three left-aligned text lines (y 7.5 / 12 / 16.5) of falling length. No solid. */
export default defineIcon({
  id: 'scan-text',
  tier: 'standard',
  tags: ['ocr', 'text', 'scanner', 'recognize', 'document', 'read'],
  category: 'security',
  parts: (ctx) => {
    const { p } = ctx;
    return {
    corners: cornersPart(ctx),
    text: part(
      [line(p(7.5, 7.5), p(16.5, 7.5)), line(p(7.5, 12), p(16.5, 12)), line(p(7.5, 16.5), p(13, 16.5))],
      { origin: p(12, 12) },
    ),
    };
  },
});
