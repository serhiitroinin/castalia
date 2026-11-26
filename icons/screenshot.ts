import { circle, defineIcon, dot, elementGeometry, line, part, polygon, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { insideOf, trim } from './image.ts';

/**
 * The window: a squircle (centrelines 2.75–19.25 × 2.25–17.25, reach 3.5) with a title bar line at 6.75,
 * the 16px stroke plus its gap below the top edge.
 */
const WINDOW = { l: 2.75, r: 19.25, t: 2.25, b: 17.25, reach: 3.5, bar: 6.75 } as const;
/**
 * The small camera in front of the window's bottom right: camera's body cut down to 12 × 9 (centrelines
 * 9.25–21.25 × 12.25–21.25, reach 3.5), its hump 5 wide at the base and 2.5 at the top (y 10.625, one
 * 16px stroke plus gap under the title bar), centred over the lens. It overhangs the window's right edge by 2.
 * The 9-unit body is the least that keeps a 16px stroke of gap round the lens dot.
 */
const CAM = { l: 9.25, r: 21.25, t: 12.25, b: 21.25, reach: 3.5, hump: { base: [12.75, 17.75], top: [14, 16.5], y: 10.625 } } as const;
/** Lens centre: the body's middle. */
const LENS: [number, number] = [15.25, 16.75];

/**
 * Screenshot: an app window with a small camera held up in front of its bottom-right corner, "a photo of
 * the screen". The window is cut back around the camera with the badge gap (camera-plus's convention) and
 * removed inside it. The lens is a ring (r 1.5) at 24 and a dot at 16 and 20, where a ring would close up
 * inside the small body. Outline only.
 */
export default defineIcon({
  id: 'screenshot',
  tier: 'standard',
  tags: ['screen capture', 'capture', 'snapshot', 'print screen', 'snip', 'window'],
  category: 'media',
  parts: (ctx: Ctx) => {
    const { p, s, r, stroke } = ctx;
    const k = stroke / s(1);
    const { l, r: right, t, b, reach, bar } = WINDOW;
    const { hump } = CAM;
    const body: Element = polygon([
      [...p(CAM.l, CAM.t), s(CAM.reach)],
      [...p(hump.base[0], CAM.t), r.detail],
      [...p(hump.top[0], hump.y), s(1.2)],
      [...p(hump.top[1], hump.y), s(1.2)],
      [...p(hump.base[1], CAM.t), r.detail],
      [...p(CAM.r, CAM.t), s(CAM.reach)],
      [...p(CAM.r, CAM.b), s(CAM.reach)],
      [...p(CAM.l, CAM.b), s(CAM.reach)],
    ]);
    const inBody = insideOf(elementGeometry(body, ctx.grid)[0]!);
    const window = roundedRect(...p(l, t), s(right - l), s(b - t), s(reach));
    return {
      window: part(clearOf(ctx, [window], [body]).flatMap((el) => trim(ctx, el, inBody))),
      bar: part([line(p(l, bar), p(right, bar))]),
      camera: part([body]),
      lens: part([k > 1.6 ? dot(p(...LENS)) : circle(p(...LENS), s(1.5))], { origin: p(...LENS) }),
    };
  },
});
