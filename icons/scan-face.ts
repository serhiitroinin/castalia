import { arc, defineIcon, dot, part } from '@castalia/dsl';
import { cornersPart } from './scan.ts';

/** Scan-face: scan's brackets around a face: two eye dots (y 9.5) over a smile (arc r 4 about the centre). No solid. */
export default defineIcon({
  id: 'scan-face',
  tier: 'standard',
  tags: ['face', 'recognition', 'biometric', 'unlock', 'identity', 'scanner'],
  category: 'security',
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      corners: cornersPart(ctx),
      face: part([dot(p(9, 9.5)), dot(p(15, 9.5)), arc(p(12, 11), s(4.5), 40, 140)], { origin: p(12, 12) }),
    };
  },
});
