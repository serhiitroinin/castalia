import { defineIcon, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';

/** Stroke in 24-unit space is 2.25 at 16px. */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * Input fields as boxes (UI units, centrelines, full live width 2.75–21.25 less half a stroke). From 20: two
 * rows, each a short label line above a squircle field (reach 2), every stroke two strokes of centreline from
 * the next, so the fields are 4.75 tall at 24 and 3.7 at 20. At 16 a label and a field per row need more
 * height than the live area holds, so the labels go and a submit button (a short pill, right-aligned) sits
 * under two 5-tall fields (ink reaching into the padding): the boxes stay the defining feature at every size.
 */
const LABEL = 5;
const BUTTON = 7;

function rows(ctx: Ctx): { labels: Element[]; fields: Element[]; button: Element[] } {
  const { p, s, stroke, hw } = ctx;
  const k = stroke / s(1);
  const g = 2 * k;
  const e = hw / s(1);
  const [l, r, top, bottom] = [2 + e, 22 - e, 2 + e, 22 - e];
  const field = (y: number, h: number) => roundedRect(...p(l, y), s(r - l), s(h), s(2));
  if (is16(ctx)) {
    // Ink may run half a stroke into the padding: the fields need two strokes of air inside as well.
    const [t16, b16] = [2.5, 21.5];
    const h = (b16 - t16 - 2 * g) / 2;
    return {
      labels: [],
      fields: [field(t16, h), field(t16 + h + g, h)],
      button: [line(p(r - BUTTON, b16), p(r, b16))],
    };
  }
  const h = (bottom - top - 3 * g) / 2;
  const labels: Element[] = [];
  const fields: Element[] = [];
  for (const y of [top, top + g + h + g]) {
    labels.push(line(p(l, y), p(l + LABEL, y)));
    fields.push(field(y + g, h));
  }
  return { labels, fields, button: [] };
}

/** Form: labelled input fields (and a submit button at 16). No solid. */
export default defineIcon({
  id: 'form',
  tier: 'standard',
  tags: ['inputs', 'fields', 'fill in', 'sign up', 'survey', 'template'],
  category: 'dev',
  parts: (ctx) => {
    const { labels, fields, button } = rows(ctx);
    return {
      fields: part(fields),
      ...(labels.length ? { labels: part(labels) } : {}),
      ...(button.length ? { button: part(button) } : {}),
    };
  },
});
