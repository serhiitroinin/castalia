import { defineIcon, dot, part, polyline, roundedRect, type Ctx, type Vec } from '@castalia/dsl';

/** Phone body (centrelines): a portrait squircle x 8.5–15.5, y 3.25–20.75, reach 3.5 (clamped to fit). */
export const PHONE = { l: 8.5, r: 15.5, t: 3.25, b: 20.75, reach: 3.5 } as const;

/** A phone outline with, from 24, a speaker dot near its foot. Exported for other device icons. */
export function phone({ p, s }: Ctx) {
  const { l, r, t, b, reach } = PHONE;
  return part([
    roundedRect(...p(l, t), s(r - l), s(b - t), s(reach)),
    dot(p((l + r) / 2, b - 3.25), undefined, { min: 24 }),
  ]);
}

/**
 * One buzz line: a zigzag from the outer edge (2.75) to two strokes short of the phone, so its teeth stay a
 * stroke clear of the body. At 16 the run is short, so it drops to a single tooth (a "<").
 */
function zigzag({ p, s, stroke }: Ctx, mirror: boolean) {
  const k = stroke / s(1);
  const outer = 2.75;
  const inner = PHONE.l - 2 * k;
  const ys = k > 2 ? [8.5, 12, 15.5] : [7.5, 9.75, 12, 14.25, 16.5];
  const pts: Vec[] = ys.map((y, i) => {
    const x = i % 2 === 0 ? inner : outer;
    return p(mirror ? 24 - x : x, y);
  });
  return polyline(pts);
}

/** Vibrate: a phone between two zigzag buzz lines. No solid. */
export default defineIcon({
  id: 'vibrate',
  tier: 'standard',
  tags: ['haptic', 'phone', 'buzz', 'silent mode', 'notification', 'rumble'],
  category: 'status',
  parts: (ctx) => ({
    phone: phone(ctx),
    buzz: part([zigzag(ctx, false), zigzag(ctx, true)]),
  }),
});
