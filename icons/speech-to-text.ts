import { defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';

/**
 * Speech on the left, text on the right (UI units). The voice: vertical bars on y 12 like audio-lines, three
 * 3.5 apart from x 3 (two 4.5 apart at 16, where three would close up). The text: three lines 4.5 apart
 * (message-text's pitch at 16) on y 7.5 / 12 / 16.5, left-aligned a clear gap after the last bar, the
 * last line short.
 */
export function voiceBars(ctx: Ctx): Element[] {
  const { p, stroke, s } = ctx;
  const k = stroke / s(1);
  const bars: readonly (readonly [number, number])[] =
    k > 2
      ? [
          [3, 2.5],
          [7.5, 5.5],
        ]
      : k > 1.6
        ? [
            [3, 2.25],
            [6.75, 5.5],
            [10.5, 3],
          ]
        : [
            [3, 2.25],
            [6.5, 5.5],
            [10, 3],
          ];
  return bars.map(([x, h]) => line(p(x, 12 - h), p(x, 12 + h)));
}

export function textLines(ctx: Ctx): Element[] {
  const { p, stroke, s } = ctx;
  const k = stroke / s(1);
  const x0 = k > 2 ? 12.25 : k > 1.6 ? 14.5 : 14;
  return [
    line(p(x0, 7.5), p(21.25, 7.5)),
    line(p(x0, 12), p(21.25, 12)),
    line(p(x0, 16.5), p(x0 + (21.25 - x0) * 0.55, 16.5)),
  ];
}

/** Speech-to-text: a short voice waveform turning into lines of text. Outline only. */
export default defineIcon({
  id: 'speech-to-text',
  tier: 'standard',
  tags: ['dictation', 'transcribe', 'transcription', 'voice', 'text', 'captions'],
  category: 'communication',
  parts: (ctx) => ({
    voice: part(voiceBars(ctx), { origin: ctx.p(6.5, 12) }),
    text: part(textLines(ctx), { origin: ctx.p(17, 12) }),
  }),
});
