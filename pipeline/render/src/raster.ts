import { existsSync } from 'node:fs';
import { Resvg, type ResvgRenderOptions } from '@resvg/resvg-js';

type FontOptions = NonNullable<ResvgRenderOptions['font']>;

export interface Theme {
  readonly name: 'light' | 'dark';
  readonly background: string;
  readonly ink: string;
  readonly muted: string;
}

export const themes: Record<'light' | 'dark', Theme> = {
  light: { name: 'light', background: '#ffffff', ink: '#141414', muted: '#8a8a8a' },
  dark: { name: 'dark', background: '#141414', ink: '#f0f0f0', muted: '#8a8a8a' },
};

/** Pixel sizes rendered per target. */
export const pixelSizes = { ui: [16, 24, 48], display: [48, 64, 96] } as const;

/** Give the root <svg> a concrete `color` so `currentColor` resolves. */
export function withColor(svg: string, color: string): string {
  return svg.replace(/<svg\b/, `<svg color="${color}"`);
}

export interface Pixels {
  readonly width: number;
  readonly height: number;
  /** RGBA, row-major. */
  readonly data: Uint8Array;
}

const NO_FONTS: FontOptions = { loadSystemFonts: false };

/** Rasterise one SVG to a square of `px` pixels. */
export function rasterize(svg: string, px: number, opts: { color?: string; background?: string } = {}): Pixels {
  const r = new Resvg(withColor(svg, opts.color ?? '#000'), {
    fitTo: { mode: 'width', value: px },
    font: NO_FONTS,
    ...(opts.background ? { background: opts.background } : {}),
  });
  const img = r.render();
  return { width: img.width, height: img.height, data: new Uint8Array(img.pixels) };
}

export function renderPng(svg: string, px: number, theme: Theme): Buffer {
  return new Resvg(withColor(svg, theme.ink), {
    fitTo: { mode: 'width', value: px },
    background: theme.background,
    font: NO_FONTS,
  })
    .render()
    .asPng();
}

const FONT_CANDIDATES = [
  '/System/Library/Fonts/Helvetica.ttc',
  '/System/Library/Fonts/SFNS.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
  '/usr/share/fonts/TTF/DejaVuSans.ttf',
];

/** Fonts for sheet labels: one known file if present (fast), otherwise system fonts. */
export function labelFonts(): FontOptions {
  const file = FONT_CANDIDATES.find((f) => existsSync(f));
  return file ? { loadSystemFonts: false, fontFiles: [file], defaultFontFamily: 'Helvetica' } : { loadSystemFonts: true };
}

/** Render a whole sheet SVG (with text) at 1:1. */
export function renderSheetPng(svg: string): Buffer {
  return new Resvg(svg, { fitTo: { mode: 'original' }, font: labelFonts() }).render().asPng();
}
