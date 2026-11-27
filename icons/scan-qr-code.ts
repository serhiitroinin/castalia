import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { qrMark, type QrLayout } from './qr-code.ts';
import { cornersPart } from './scan.ts';

/**
 * qr-code's mark shrunk into scan's frame (ink inside 6.5–17.5). 24: three hollow finders 3.25 wide (reach 1.2).
 * 16 and 20: the finders can't hold a counter, so each is a dot (r 1.75, 1.5 at 16). The data dots go: four brackets and three finders
 * fill the standard budget, and the three corner finders alone are what says QR.
 */
function framedQr(ctx: Ctx): QrLayout {
  const k = ctx.stroke / ctx.s(1);
  const [a, b] = [6.5 + k / 2, 17.5 - k / 2];
  if (k > 1.6) return { a, b, w: 3.5, reach: 1.2, eye: 0, data: 'one', blob: k > 2 ? 1.5 : 1.75, inset: 0 };
  return { a, b, w: 3.25, reach: 1.2, eye: 0, data: 'one', inset: 0 };
}

/**
 * Scan-qr-code: scan's four brackets around qr-code's mark (its three corner finders), what a phone camera
 * frames to read a code. No solid.
 */
export default defineIcon({
  id: 'scan-qr-code',
  tier: 'standard',
  tags: ['qr scanner', 'scan qr', 'code reader', 'camera', 'scan', 'qr'],
  category: 'commerce',
  parts: (ctx) => {
    const { finders } = qrMark(ctx, framedQr(ctx));
    return { corners: cornersPart(ctx), code: part(finders, { origin: ctx.p(12, 12) }) };
  },
});
