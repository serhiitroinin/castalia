import { defineIcon, line, part } from '@castalia/dsl';

/** Bars (UI units): minus's 15-long arm, three of them 6 apart around the centre line. */
const BAR = { x0: 4.5, x1: 19.5, pitch: 6 } as const;

/**
 * Menu (hamburger): three of minus's bars stacked, 6 apart, so the menu, minus and x share one arm length and
 * round ends. A bare glyph: no solid.
 */
export default defineIcon({
  id: 'menu',
  tier: 'lean',
  glyph: true,
  tags: ['hamburger', 'navigation', 'bars', 'drawer', 'nav', 'options'],
  category: 'navigation',
  parts: ({ p }) => {
    const bar = (i: number) => part([line(p(BAR.x0, 12 + i * BAR.pitch), p(BAR.x1, 12 + i * BAR.pitch))], { origin: p(12, 12) });
    return { top: bar(-1), middle: bar(0), bottom: bar(1) };
  },
});
