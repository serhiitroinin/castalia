import { circle, defineIcon, line, part, type Ctx } from '@castalia/dsl';

/**
 * The tape glyph (UI units, centrelines): two reels on y 11.5 joined by a straight tangent along their
 * bottoms. 24: r 4.25 on x 6.75 / 17.25, so the reels keep a full stroke of air between them. 20 and 16 shrink
 * the reels and spread them to the live edge, so the air stays a stroke wide at the heavier strokes.
 */
export function reels({ stroke, s }: Ctx): { r: number; l: number; rx: number; y: number } {
  const k = stroke / s(1);
  if (k > 2) return { r: 3.5, l: 6.25, rx: 17.75, y: 11.5 };
  if (k > 1.6) return { r: 3.75, l: 6.5, rx: 17.5, y: 11.5 };
  return { r: 4.25, l: 6.75, rx: 17.25, y: 11.5 };
}

/** Voicemail: two tape reels joined by a straight line along their bottoms. Outline only. */
export default defineIcon({
  id: 'voicemail',
  tier: 'standard',
  tags: ['voice message', 'answering machine', 'recording', 'tape', 'telephone', 'audio'],
  category: 'communication',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { r, l, rx, y } = reels(ctx);
    return {
      reels: part([circle(p(l, y), s(r)), circle(p(rx, y), s(r))]),
      tape: part([line(p(l, y + r), p(rx, y + r))]),
    };
  },
});
