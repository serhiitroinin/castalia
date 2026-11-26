import { defineIcon, dot, part, path, type Ctx, type Element } from '@castalia/dsl';

/** Question-mark proportions, UI units: bowl radius, the hook's drop to the stem, stem length, stem end to dot. */
export interface QuestionSize {
  readonly bowl: number;
  readonly hook: number;
  readonly stem: number;
  readonly gap: number;
  /** Optional drop of the whole mark below centre (UI units): the bowl carries most of the ink. */
  readonly drop?: number;
}

/** Where the bowl starts (upper left) and hands over to the hook (lower right), degrees clockwise from east. */
const START = 200;
const TURN = 35;

/**
 * The question mark centred on (12, 12): a round bowl from the upper left over the top to the lower right, a
 * soft hook that lands vertical on the centre line, a short stem and a dot. `help` draws it full size;
 * circle-help and help-square draw it smaller in the ring and the box.
 */
export function questionMark({ p, s }: Ctx, q: QuestionSize): Element[] {
  const { bowl: R, hook, stem, gap } = q;
  const height = 2 * R + hook + stem + gap;
  const y0 = 12 + (q.drop ?? 0) - height / 2 + R;
  const rad = (d: number) => (d * Math.PI) / 180;
  const at = (deg: number): [number, number] => [12 + R * Math.cos(rad(deg)), y0 + R * Math.sin(rad(deg))];
  const [sx, sy] = at(START);
  const [ex, ey] = at(TURN);
  const tx = -Math.sin(rad(TURN));
  const ty = Math.cos(rad(TURN));
  const neckY = y0 + R + hook;
  const k1 = 0.45 * Math.hypot(ex - 12, neckY - ey);
  const k2 = 0.5 * hook + 0.15 * R;
  const P = (x: number, y: number) => p(x, y).map((n) => +n.toFixed(4)).join(' ');
  const d =
    `M ${P(sx, sy)} A ${s(R)} ${s(R)} 0 1 1 ${P(ex, ey)} ` +
    `C ${P(ex + tx * k1, ey + ty * k1)} ${P(12, neckY - k2)} ${P(12, neckY)} L ${P(12, neckY + stem)}`;
  return [path(d), dot(p(12, neckY + stem + gap))];
}

/** The bare glyph's proportions: bowl 4.5, ink about 16.75 tall, set 0.5 low so the bowl's weight sits on centre. */
export const HELP: QuestionSize = { bowl: 4.5, hook: 1.75, stem: 1, gap: 3.5, drop: 0.5 };

/** Bare question mark. A glyph: no solid (a selected state does not apply to a punctuation mark). */
export default defineIcon({
  id: 'help',
  tier: 'lean',
  glyph: true,
  tags: ['question', 'question mark', 'faq', 'support', 'unknown', 'ask'],
  category: 'status',
  parts: (ctx) => ({ mark: part(questionMark(ctx, HELP)) }),
});
