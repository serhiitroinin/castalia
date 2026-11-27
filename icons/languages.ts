import { defineIcon, line, part, path, polyline, transformPath, type Ctx, type Element } from '@castalia/dsl';

/**
 * The translate pair side by side on y 4–19.5 (UI units, centrelines), a CJK sign on the left and a Latin
 * capital A on the right, with a clear gap between them.
 *
 * The CJK sign, as in 文: a dot-stroke tick above a head bar on y 7, then two falling strokes crossing
 * under it from y 11.5 (a stroke of air under the bar at 16): the right-falling one straight down to the
 * bottom right, the left-falling one a soft curve down to the bottom left.
 */
export function cjkSign({ p, s }: Ctx): Element[] {
  return [
    line(p(6.75, 4), p(6.75, 7)),
    line(p(2.75, 7), p(10.75, 7)),
    line(p(4, 11.5), p(9.25, 19.5)),
    path(transformPath('M9.5 11.5C8.75 15 6.5 18 2.75 19.5', { scale: s(1) })),
  ];
}

/**
 * The Latin A: legs from a soft apex (reach 1.5) at (17.5, 4) down to the baseline (19.5) at 13.75 and
 * 21.25, the crossbar 0.65 of the way down.
 */
export function latinA({ p, s }: Ctx): Element[] {
  const apex: [number, number] = [17.5, 4];
  const [l, r, base] = [13.75, 21.25, 19.5];
  const t = 0.65;
  const at = (x: number): number => apex[0] + (x - apex[0]) * t;
  const y = apex[1] + (base - apex[1]) * t;
  return [
    polyline([p(l, base), [...p(...apex), s(1.5)], p(r, base)]),
    line(p(at(l), y), p(at(r), y)),
  ];
}

/** Languages: the translate pair, a CJK sign beside a Latin A. Outline only. */
export default defineIcon({
  id: 'languages',
  tier: 'standard',
  tags: ['translate', 'language', 'translation', 'localization', 'multilingual', 'locale'],
  category: 'communication',
  parts: (ctx) => ({
    sign: part(cjkSign(ctx), { origin: ctx.p(6.75, 11.75) }),
    letter: part(latinA(ctx), { origin: ctx.p(17.5, 11.75) }),
  }),
});
