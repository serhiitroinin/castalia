import { defaultMotionCharacter, type MotionCharacter } from '@castalia/rulebook';
import { cssEasing, durationMs } from './easing.js';
import type { KeyframeValue, MotionSpec, Recipe, Track, Trigger } from './types.js';

export interface CssOptions {
  /** Class added to the root `<svg>`; scopes every rule. Default `castalia-<icon>`. */
  readonly className?: string;
  /** Only emit these recipes (by name), regardless of character. Default: every recipe of `character`. */
  readonly recipes?: readonly string[];
  /**
   * Motion character to ship. Recipes tagged with another character are dropped;
   * untagged recipes are always kept. Default: the rulebook's `defaultMotionCharacter` (`precise`).
   */
  readonly character?: MotionCharacter;
  /** Hover also fires when this ancestor is hovered (e.g. the button or row holding the icon). */
  readonly hoverAncestor?: string;
  /** An ancestor class that forces reduced motion, in addition to `prefers-reduced-motion`. */
  readonly reducedMotionClass?: string;
  /** CSS custom property that scales every duration and delay (e.g. `--motion-scale`; 4 = 0.25× speed). */
  readonly timeScaleVar?: string;
}

const triggerSelector: Record<Trigger, (cls: string) => string> = {
  hover: (cls) => `.${cls}:hover`,
  state: (cls) => `.${cls}.is-active`,
  loop: (cls) => `.${cls}.is-loading`,
  once: (cls) => `.${cls}`,
  reveal: (cls) => `.${cls}`,
};

const r3 = (n: number): number => Math.round(n * 1000) / 1000;
const partSel = (part: string): string => `[data-part="${part}"]`;

function declaration(track: Track, value: KeyframeValue, unitScale: number): string {
  switch (track.property) {
    case 'rotate':
      return `rotate: ${r3(value as number)}deg`;
    case 'translate': {
      const [x, y] = value as readonly [number, number];
      return `translate: ${r3(x * unitScale)}px ${r3(y * unitScale)}px`;
    }
    case 'scale':
      return `scale: ${r3(value as number)}`;
    case 'opacity':
      return `opacity: ${r3(value as number)}`;
    case 'draw':
      return `stroke-dashoffset: ${r3(1 - (value as number))}`;
  }
}

function keyframesName(cls: string, recipe: Recipe, track: Track): string {
  return `${cls}-${recipe.name}-${track.part}-${track.property}`.replace(/[^a-zA-Z0-9-]/g, '-');
}

/**
 * CSS generator: returns the SVG with an embedded `<style>` holding keyframes.
 * - hover → `svg:hover`, state → `.is-active`, loop → `.is-loading` (infinite), once/reveal → on mount.
 * - Uses individual transform properties (`rotate`, `translate`, `scale`) so tracks on the same part compose.
 * - `draw` tracks set `pathLength="1"` on the part's shapes and animate `stroke-dashoffset`.
 * - `prefers-reduced-motion: reduce` disables every animation; state recipes jump to their end pose.
 */
export function generateCss(svg: string, spec: MotionSpec, options: CssOptions = {}): string {
  const cls = options.className ?? `castalia-${spec.icon}`;
  const ms = (n: number): string => (options.timeScaleVar ? `calc(${n}ms * var(${options.timeScaleVar}, 1))` : `${n}ms`);
  const selector = (trigger: Trigger): string =>
    trigger === 'hover' && options.hoverAncestor
      ? `${triggerSelector.hover(cls)} PART, .${options.hoverAncestor}:hover .${cls} PART`
      : `${triggerSelector[trigger](cls)} PART`;
  const character = options.character ?? defaultMotionCharacter;
  const recipes = options.recipes
    ? spec.recipes.filter((r) => options.recipes!.includes(r.name))
    : spec.recipes.filter((r) => !r.character || r.character === character);
  const unitScale = spec.viewBox / 24;
  const rules: string[] = [];
  const reduced: string[] = [];
  const drawParts = new Set<string>();
  const usedParts = new Set<string>();

  for (const recipe of recipes) {
    const byPart = new Map<string, string[]>();
    recipe.tracks.forEach((track, i) => {
      usedParts.add(track.part);
      if (track.property === 'draw') drawParts.add(track.part);
      const name = keyframesName(cls, recipe, track);
      const frames = track.keyframes
        .map((kf) => `${r3(kf.at * 100)}% { ${declaration(track, kf.value, unitScale)}; }`)
        .join(' ');
      rules.push(`@keyframes ${name} { ${frames} }`);
      const delay = (track.delay ?? 0) + i * (recipe.stagger ?? 0);
      const iterations = recipe.iterations ?? (recipe.trigger === 'loop' ? 'infinite' : 1);
      const fill = recipe.trigger === 'hover' || recipe.trigger === 'loop' ? 'none' : 'both';
      const anim = `${name} ${ms(durationMs(track.duration))} ${cssEasing(track.easing)} ${ms(delay)} ${iterations} ${fill}`;
      const list = byPart.get(track.part) ?? [];
      list.push(anim);
      byPart.set(track.part, list);
      if (recipe.trigger === 'state') {
        const last = track.keyframes[track.keyframes.length - 1];
        if (last) reduced.push(`${triggerSelector.state(cls)} ${partSel(track.part)} { ${declaration(track, last.value, unitScale)}; }`);
      }
    });
    for (const [part, anims] of byPart) {
      rules.push(`${selector(recipe.trigger).replaceAll('PART', partSel(part))} { animation: ${anims.join(', ')}; }`);
    }
  }

  const base: string[] = [];
  for (const part of usedParts) {
    const origin = spec.parts[part]?.origin ?? [spec.viewBox / 2, spec.viewBox / 2];
    base.push(
      `.${cls} ${partSel(part)} { transform-box: view-box; transform-origin: ${r3(origin[0])}px ${r3(origin[1])}px; }`,
    );
  }
  for (const part of drawParts) base.push(`.${cls} ${partSel(part)} { stroke-dasharray: 1; }`);

  const reducedBody = `.${cls} [data-part] { animation: none !important; }${reduced.length ? ' ' + reduced.join(' ') : ''}`;
  const css = [
    ...base,
    ...rules,
    `@media (prefers-reduced-motion: reduce) { ${reducedBody} }`,
    ...(options.reducedMotionClass
      ? [
          `.${options.reducedMotionClass} .${cls} [data-part] { animation: none !important; }`,
          ...reduced.map((r) => `.${options.reducedMotionClass} ${r}`),
        ]
      : []),
  ].join('\n');

  let out = svg.replace(/<svg\b([^>]*)>/, (_m, attrs: string) => {
    const withClass = /\sclass="/.test(attrs)
      ? attrs.replace(/\sclass="([^"]*)"/, ` class="$1 ${cls}"`)
      : `${attrs} class="${cls}"`;
    return `<svg${withClass}>\n<style>\n${css}\n</style>`;
  });
  for (const part of drawParts) out = addPathLength(out, part);
  return out;
}

/** Add `pathLength="1"` to every shape inside `<g data-part="part">`. */
function addPathLength(svg: string, part: string): string {
  const open = `<g data-part="${part}"`;
  const start = svg.indexOf(open);
  if (start < 0) return svg;
  const end = svg.indexOf('</g>', start);
  const inner = svg
    .slice(start, end)
    .replace(/<(path|circle|line|polyline|polygon|rect|ellipse)\b(?![^>]*pathLength)/g, '<$1 pathLength="1"');
  return svg.slice(0, start) + inner + svg.slice(end);
}
