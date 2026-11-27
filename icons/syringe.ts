import { defineIcon, part, path, transformPath, type Ctx } from '@castalia/dsl';

/**
 * The syringe drawn level (UI units, centrelines; needle to the left) and turned 45° so the needle points to the
 * bottom left (the flange runs on from the barrel's back end): needle 0.5–6.5 on the axis, barrel 6.5–16.5 and 5 across, finger flange across its back end 10
 * tall, plunger rod to 21.5 and a thumb rest as wide as the barrel; dose marks along the top from 24px.
 */
const turned = ({ s }: Ctx, d: string): string => transformPath(d, { rotate: -45, scale: s(1) });

/** Syringe: needle bottom left, barrel, flange, plunger and thumb rest top right. No solid. */
export default defineIcon({
  id: 'syringe',
  tier: 'standard',
  tags: ['injection', 'vaccine', 'needle', 'shot', 'medicine', 'vaccination'],
  category: 'health',
  parts: (ctx) => {
    const T = (d: string) => path(turned(ctx, d));
    const mark = (x: number) => path(turned(ctx, `M${x} 9.5V11.5`), { min: 24 });
    return {
      syringe: part(
        [
          T('M0.5 12H6.5V9.5H16.5V14.5H6.5V12'),
          T('M16.5 7V9.5'),
          T('M16.5 14.5V17'),
          T('M16.5 12H21.5'),
          T('M21.5 9.5V14.5'),
          mark(9.5),
          mark(12.5),
        ],
        { origin: ctx.p(12, 12) },
      ),
    };
  },
});
