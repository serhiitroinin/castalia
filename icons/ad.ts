import { defineIcon, part, path, transformPath, type Ctx } from '@castalia/dsl';
import { letterA, strokeK } from './type.ts';

const n = (x: number): string => String(Math.round(x * 1000) / 1000);

/**
 * "D" as hd draws it (UI units, top-left x, t; width w, height h): a stem plus a bowl whose corners are quarter
 * arcs of radius min(w, h/2), no top or bottom bar.
 */
function letterD(x: number, t: number, w: number, h: number): string {
  const b = t + h;
  const r = x + w;
  const q = Math.min(w, h / 2);
  return `M${n(x)} ${n(t)}V${n(b)}A${n(q)} ${n(q)} 0 0 0 ${n(r)} ${n(b - q)}V${n(t + q)}A${n(q)} ${n(q)} 0 0 0 ${n(x)} ${n(t)}Z`;
}

/**
 * The setting per size (UI units): cap height h, the A's half-width, the D's width, and where the A starts on the
 * left, so the word centres on 12. hd's spacing: the A's open side and the D's bowl keep a stroke plus a clear
 * pixel (plus 0.25 slack) apart. No box: a 20 × 14 badge round "AD" is the reference libraries' construction, so
 * the letters stand alone, as large as the live area allows.
 */
const SET = {
  24: { h: 11, half: 4.25, dw: 5.5, left: 3.625 },
  20: { h: 10.5, half: 4, dw: 5.25, left: 3.75 },
  16: { h: 10, half: 3.75, dw: 5, left: 3.75 },
} as const;

/** Ad: the letters A and D, the advert or sponsored label. No solid. */
export default defineIcon({
  id: 'ad',
  tier: 'standard',
  tags: ['advert', 'advertisement', 'sponsored', 'promotion', 'marketing', 'badge'],
  category: 'design',
  parts: (ctx: Ctx) => {
    const { s } = ctx;
    const k = strokeK(ctx);
    const u = k > 2 ? 16 : k > 1.6 ? 20 : 24;
    const { h, half, dw, left } = SET[u];
    const clear = 24 / u;
    const gap = k + clear + 0.25;
    const t = 12 - h / 2;
    const b = t + h;
    const dx = left + 2 * half + gap;
    return {
      letters: part([
        ...letterA(ctx, { x: left + half, t, b, half }),
        path(transformPath(letterD(dx, t, dw, h), { scale: s(1) })),
      ]),
    };
  },
});
