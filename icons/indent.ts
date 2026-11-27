import { defineIcon, part, path, polyline, transformPath, type Ctx } from '@castalia/dsl';
import { TEXT } from './align-left.ts';
import { chevronPoints } from './chevron-right.ts';

/**
 * The indent drawing (UI units, centrelines): align-left's four rows (5 apart, 3.25–20.75), the top and bottom
 * rows full, the middle two pushed in to start at 10.25, and chevron-right's chevron at 0.65 (2.9 along, 5.85
 * across) in the freed slot, centred on (5.5, 12), pointing right (indent) or left (outdent). The chevron's
 * ends keep a 16px stroke of air to the full rows.
 */
export const INDENT = { x: 10.25, k: 0.65, c: [5.5, 12] as const } as const;

export function indentParts({ p, s }: Ctx, dir: 'right' | 'left') {
  const { x0, x1, ys } = TEXT;
  // The four rows as one path, so rows and chevron stay inside the lean budget.
  const rows = ys.map((y, i) => `M${i === 0 || i === ys.length - 1 ? x0 : INDENT.x} ${y}H${x1}`).join('');
  return {
    lines: part([path(transformPath(rows, { scale: s(1) }))]),
    chevron: part([polyline(chevronPoints(dir, INDENT.k, INDENT.c).map(([x, y]) => p(x, y)))]),
  };
}

/** Indent: text rows with the middle ones pushed in and a chevron pointing right into the gap. A glyph: no solid. */
export default defineIcon({
  id: 'indent',
  tier: 'lean',
  glyph: true,
  tags: ['increase indent', 'tab', 'paragraph', 'format', 'nest', 'text'],
  category: 'text-editing',
  parts: (ctx) => indentParts(ctx, 'right'),
});
