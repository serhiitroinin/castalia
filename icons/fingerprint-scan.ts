import { defineIcon, part } from '@castalia/dsl';
import { fingerprint } from './fingerprint.ts';
import { cornersPart } from './scan.ts';

/** Fingerprint-scan: scan's brackets around fingerprint's print at half size (5 wide, 5.5 tall) (`fingerprint`). No solid. */
export default defineIcon({
  id: 'fingerprint-scan',
  tier: 'standard',
  tags: ['biometric', 'fingerprint', 'scanner', 'touch', 'identity', 'authentication'],
  category: 'security',
  parts: (ctx) => ({
    corners: cornersPart(ctx),
    print: part(fingerprint(ctx, { c: [12, 11.5], W: 5, H: 5.5 }), { origin: ctx.p(12, 12) }),
  }),
});
