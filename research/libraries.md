# Icon library survey

Checked 2026-11-23. Versions and dates come from the npm registry (`registry.npmjs.org/<pkg>`, latest tag and publish date). Counts come from the official site or README where one is stated, otherwise from the Iconify collections API (`https://api.iconify.design/collections`). Iconify counts **every variant file** (e.g. Phosphor's 9,072 = 1,512 × 6 weights). Geometry was checked by reading raw SVG source (GitHub raw or `api.iconify.design/<prefix>/<name>.svg`), not taken on trust from docs.

Legend: **[V]** = verified from a source or raw SVG on 2026-11-23. **[U]** = unverified, from memory or secondary sources.

## Comparison table

| Library | Concepts (version, date) | Grid / viewBox | Default stroke | Caps / joins | Variants | Licence | Animation |
|---|---|---|---|---|---|---|---|
| Lucide | ~2,098 (1.78.0, 2026-11-23) | 24 | 2 | round / round | outline only | ISC | none official (lucide-animated, 3rd party) |
| Feather | 286 (4.29.2, 2024-05-01) | 24 | 2 | round / round | outline | MIT | none |
| Tabler | 6,545 SVGs (3.52.0, 2026-11-14) | 24 | 2 (adjustable) | round / round | outline + filled | MIT | none |
| Phosphor | 1,512 × 6 (core: react 2.1.10, 2025-05-22) | 256 (16-unit design grid) | 16/256 = 1.5 @24 (Regular) | round / round | Thin, Light, Regular, Bold, Fill, Duotone | MIT | none |
| Heroicons | ~322 × 4 (2.2.0, 2024-11-18) | 24 / 20 / 16 | 1.5 (outline 24) | round / round | outline 24, solid 24, mini 20, micro 16 | MIT | none |
| Material Symbols | 3,800+ (Google docs) [V]; SVG pkg 0.49.0, 2026-11-12 | 24 (opsz 20–48) | weight axis 100–700 | squared terminals (M2 spec) | Outlined/Rounded/Sharp × FILL × wght × GRAD × opsz | Apache-2.0 | FILL axis can be animated; no named motion |
| SF Symbols | 7,000+ (SF Symbols 7, "27" build) | per-weight template | 9 weights × 3 scales | round, calligraphic | monochrome/hierarchical/palette/multicolour, gradients | Apple licence: Apple platforms only | **yes**: Bounce, Wiggle, Breathe, Rotate, Draw On/Off, Magic Replace, Variable Color/Draw |
| Iconoir | 1,383 + 288 solid (7.12.2, 2026-11-04) | 24 | 1.5 | round / round | regular + partial solid | MIT | none |
| Remix Icon | 3,200+ (4.9.1, 2026-01-29) | 24 | ~2 (fill-based outlines) | mostly square-ish, filled shapes | `-line` / `-fill` | Remix Icon License 1.0 (changed Jan 2026) | none |
| Radix Icons | ~332 (1.3.2, 2024-11-14) | 15 | n/a (filled outlines, ~1px weight) | n/a | single | MIT | none |
| Bootstrap Icons | 2,078 (1.13.2, 2026-10-08) | 16 | n/a (filled outlines) | n/a | outline + `-fill` | MIT | none |
| Fluent System Icons | ~20,000 SVGs across sizes/styles (1.1.347, 2026-11-18) | 10/12/16/20/24/28/32/48 | filled outlines (~1.5 @24) | rounded | Regular, Filled, Light, Color | MIT | none (Fluent 2 animated icons in some MS products [U]) |
| Hugeicons | free 4,600+ (core-free 4.4.0, 2026-10-28); 60,000+ in Pro | 24 | 1.5 | round / round | Stroke, Twotone, Duotone, Solid, Bulk × Rounded/Standard/Sharp | free: MIT; Pro: commercial | none advertised |
| Untitled UI | free 1,100+ line; Pro 4,600+ (0.0.23, 2026-09-22) | 24 | 2 | round / round [U] | line (free); duocolor, duotone, solid (Pro) | free pkg MIT; Figma free licence | none |
| Streamline Core (free) | ~1,000 per style free [conflicting figures] | 14 | 1 | round / round | Core Line/Solid/Duo/Flat/Pop/Neon… | free: CC BY 4.0 (attribution) | none |
| Carbon (IBM) | ~2,644 (11.92.0, 2026-11-04) | 32 artboard (16/20/24/32 use) | 2 @32 (1 @16 equivalent) | filled outlines, flat ends | single style | Apache-2.0 | none |
| Simple Icons | 3,472 brands (16.38.1, 2026-11-22) | 24 | n/a (one filled path) | n/a | single colour + hex | CC0 (marks remain trademarks) | none |
| Solar (extra) | ~1,200 × 6 = 9,576 SVGs | 24 | 1.5 | round / round | Linear, Outline, Broken, Line Duotone, Bold, Bold Duotone | CC BY 4.0 | none |
| Font Awesome 7 (extra) | 2,000+ free; 61,764 Pro, 27 styles | 32-ish (varies by glyph) | weights | varies | Solid/Regular/Light/Thin + Sharp + packs | Free: CC BY 4.0 icons / OFL fonts / MIT code | basic CSS (spin, beat, fade, bounce, shake) [U] |
| MingCute (extra) | 4,526 SVGs (line + fill) | 24 | ~1.5–2 filled outlines | rounded | line / fill | Apache-2.0 | none |
| Central Icon System (extra) | paid, ~1,700+ [U] | 24 | 1 / 1.5 / 2 | round or square | join × fill × radius 0–3 × stroke packages | commercial (licence key) | none |

## Lucide
- **Count / version:** ~2,098 icons (Iconify mirror of Lucide); `lucide-static` 1.78.0 released 2026-11-23 [V] ([releases](https://github.com/lucide-icons/lucide/releases)).
- **Grid:** 24×24, ≥1px padding (live 22) [V] ([design guide](https://lucide.dev/guide/design/icon-design-guide)).
- **Stroke:** 2px, centred, never mixed. Caps/joins round [V].
- **Corners:** 2px radius on 90° corners of shapes ≥8px; 1px below 8px; **2.41 (1+√2)** for diagonal right angles; corners stay sharp where >2 lines meet [V].
- **Spacing:** ≥2px between distinct elements, and inner gaps ≥2px ("a 2px circle should fit") [V].
- **Optical:** match the darkness of the reference `circle`/`square` icons (blur test); optical centring for asymmetric icons; grid-aligned diagonals [V].
- **Variants:** outline only. Modifiers are drawn as knockouts, e.g. `bell-dot` cuts the bell away around a r3 dot [V] (raw `api.iconify.design/lucide/bell-dot.svg`).
- **Animation:** none official. Third-party `lucide-animated` (MIT, 350–428 icons, Motion/React, hover-triggered) [V] ([lucide-animated.com](https://lucide-animated.com/skill.md), [GitHub](https://github.com/pqoqubbw/icons)).
- **Distribution:** `lucide`, `lucide-react`, `-vue`, `-svelte`, `-angular`, `-static`, React Native, Flutter ports; Figma plugin [U for full list].
- **Naming:** kebab-case, object-first, with modifier suffixes (`-dot`, `-plus`, `-off`), numbered variants (`calendar-1`).
- **Coverage:** strong on general UI, dev, files and arrows. Weak on domain areas (health, maps detail) and on AI/LLM concepts.
- **Recognisable by:** uniform 2px round strokes, r2 rounded rectangles, the speech-bubble tail at the bottom-left of `message-square` (path ends `…L2 21.286V5`) [V].
- **Verdict:** the baseline Castalia is judged against. Copy the rigour of its guide (2.41 radius rule, blur test, >2-lines-sharp rule). Avoid its "nothing distinctive" look.

## Feather
- 286 icons; last release 4.29.2 on 2024-05-01, so effectively frozen [V] ([GitHub](https://github.com/feathericons/feather)).
- 24 grid, 2px, round caps/joins [V] (raw `home.svg`). Outline only, MIT. Distributed as `feather-icons`, a sprite and a JS replacer.
- Recognisable by the same round 2px look as Lucide, which forked it in 2020.
- **Verdict:** historical ancestor. Its "round-everything 2px" look is now a commodity, so it offers nothing to learn beyond restraint.

## Tabler
- 6,545 SVGs (outline plus filled subset), 3.52.0, 2026-11-14 [V] ([tabler.io/icons](https://tabler.io/icons)).
- 24 grid, ≥1px padding, 2px stroke (adjustable), round caps/joins, **r2 on rectangles**, 2px between elements, keyline circle/square/wide/tall [V] ([design guide](https://docs.tabler.io/icons/design-guide)). Paths are `<path>` only; no groups, transforms or masks.
- Variants: outline + filled. MIT. Packages for React, RN, Vue, Preact, Svelte, Solid, Angular, Astro, plus a webfont and Figma plugin.
- Naming: kebab-case, plenty of numbered and redundant variants (`home-2`, `home-dot`). The SVG header carries tags, category, version and unicode metadata [V] (raw `outline/home.svg`).
- **Verdict:** volume leader in the Lucide style. Learn from its per-icon metadata header (tags, category, version). Avoid its numbered near-duplicates, which Castalia already bans.

## Phosphor
- 1,512 concepts × 6 weights = 9,072 SVGs (Iconify); `@phosphor-icons/web` 2.1.1, react 2.1.10 (2025-05-22). The README still says "1,248" and is stale [V] ([homepage README](https://github.com/phosphor-icons/homepage)).
- viewBox **256**, designed on a 16-unit grid. Strokes are pre-outlined fills. Measured: Thin 8 units (0.75 @24), Regular 16 (1.5 @24), Bold 24 (2.25 @24) [V from raw `house*.svg`]; Light 12 (1.125) [U].
- Round caps/joins, generous corner radii, slightly friendly proportions.
- Weights: Thin, Light, Regular, Bold, Fill, Duotone (secondary layer at 20% opacity) [V/U on opacity].
- MIT. Packages: `@phosphor-icons/core|web|react|vue`, plus Flutter, SwiftUI, Elm, Figma, Sketch, Penpot. Catalog metadata includes categories, tags, `published_in`, `updated_in` [V] ([core](https://github.com/phosphor-icons/core)).
- Naming: kebab-case plus a weight suffix (`house-bold`).
- **Recognisable by:** the weight axis and duotone; friendly geometry.
- **Verdict:** proves that one hand drawing every weight sells. Castalia's UI-vs-Display pair is a different axis (size), so don't compete on weight count. Its `published_in`/`updated_in` metadata is worth copying.

## Heroicons
- ~322 icons × 4 styles (Iconify 1,288); 2.2.0, 2024-11-18, slow cadence [V].
- Outline 24 uses **stroke 1.5**, round caps/joins [V] (raw `optimized/24/outline/home.svg`). Solid 24, Mini 20 (solid) and Micro 16 (solid) are separately drawn at each size, so each size is its own optical master.
- MIT; `@heroicons/react`, `@heroicons/vue`; copy-SVG site [V] ([GitHub](https://github.com/tailwindlabs/heroicons)).
- Coverage: small and UI-only, with clear gaps (domain, dev, AI).
- **Verdict:** small-size masters drawn per size are the pattern Castalia's UI/Display split follows. Learn its restraint and Tailwind-native ergonomics. Its small concept count is a gap to exploit.

## Material Symbols
- 3,800+ icons (Google docs; the same page also says "over 2,500", so the page contradicts itself) [V] ([docs](https://developers.google.com/fonts/docs/material_symbols)). Material Icons (classic) is frozen since 2022 [V] ([repo](https://github.com/google/material-design-icons)).
- Variable font axes: FILL 0–1, wght 100–700, GRAD −50…200, opsz 20–48 [V]. Styles: Outlined, Rounded, Sharp.
- Construction (M2 system icons): 24dp canvas, **20dp live area, 2dp padding**, keylines circle Ø20, square 18, rect 20×16/16×20, 2dp exterior radius, **square interior corners, squared stroke terminals**, single 2dp stroke [V] ([material.io system icons](https://material.io/design/iconography/system-icons.html), via search excerpt). Castalia's keylines are identical to Material's.
- Apache-2.0. Distributed through Google Fonts (variable/static), SVG, Android VectorDrawable, Apple Symbols format. The `@material-symbols/*` npm packages are community-run (marella) [V].
- Naming: snake_case ligatures (`mark_email_unread`).
- **Recognisable by:** squared terminals, squared interior corners, rounded exterior corners, heavy filled feel, and optical-size and grade axes.
- **Verdict:** the gold standard for parametric axes (grade for dark mode, opsz). Castalia's Display master is a manual "opsz 48". Consider a **grade-like dark-mode stroke offset** (e.g. −0.125). Avoid squared terminals, which read as Material.

## SF Symbols (reference only)
- 7,000+ symbols, 9 weights × 3 scales, 4 rendering modes plus gradients [V] ([developer.apple.com/sf-symbols](https://developer.apple.com/sf-symbols/)).
- Animation: Bounce, Wiggle, Rotate, Breathe, Pulse, Scale, Appear/Disappear, Magic Replace, **Draw On/Off** (Whole / By Layer / Individually) and **Variable Draw** for progress. Draw annotations, bidirectional motion and "adaptive end caps" are available in custom symbols [V] ([WWDC25 session 337](https://developer.apple.com/videos/play/wwdc2025/337/)).
- Licence: only for apps on Apple platforms; not for logos; not usable in a third-party library [U: from licence summary, the page links to terms].
- **Verdict:** the motion model to emulate: **layer-annotated parts plus named effect presets plus draw direction**. Castalia's `data-part` / `motion.json` plan is the open equivalent. Do not trace or derive any shapes from it.

## Iconoir
- 1,383 regular + 288 solid = 1,671 [V] ([GitHub](https://github.com/iconoir-icons/iconoir)); 7.12.2, 2026-11-04.
- 24 grid, **stroke 1.5**, round caps/joins; light, airy, slightly geometric/editorial (e.g. `home` is a roof line and an open wall line, not a closed house) [V raw `regular/home.svg`].
- MIT; `iconoir`, `iconoir-react`, `-react-native`, `@iconoir/vue`, Flutter, Swift, CSS, Figma, Framer.
- **Recognisable by:** 1.5 weight plus open, reduced constructions with missing segments.
- **Verdict:** the closest neighbour to Castalia's 1.75 weight. Its open constructions edge toward "B breathing gaps" (see landscape.md). Castalia needs to be measurably different from it at 16px.

## Remix Icon
- 3,200+ (Iconify 3,188 at 4.8.0); npm `remixicon` 4.9.1, 2026-01-29 [V] ([GitHub](https://github.com/Remix-Design/RemixIcon)).
- 24 grid; drawn as filled outlines, so stroke is not editable. `-line` / `-fill` pairs; neutral, slightly squared, Chinese-design-team geometry.
- **Licence:** changed from Apache-2.0 to the **Remix Icon License 1.0** in January 2026. The `remixicon` package metadata still says Apache-2.0 while `@remixicon/react` says the new licence [V]. Changes are tracked in GitHub issue #1069. Treat it as non-OSI.
- Naming: `ri-{name}-{line|fill}`. No brand logos (the README points to Simple Icons).
- **Verdict:** a good example of the line/fill pairing done everywhere. Its licence switch is a warning: decide Castalia's licence once and don't change it.

## Radix Icons
- ~332 icons at **15×15** (Iconify 332) [V]; 1.3.2, 2024-11-14 (slow) [V] ([GitHub](https://github.com/radix-ui/icons)). MIT; WorkOS.
- Filled outlines at ~1px visual weight, pixel-snapped to 15px; crisp, small, utilitarian.
- **Verdict:** shows that an odd grid (15) gives crispness at exactly one size. Not relevant for Castalia's 16–36px scaling.

## Bootstrap Icons
- 2,078 icons, 27 categories; 1.13.2, 2026-10-08 [V] ([icons.getbootstrap.com](https://icons.getbootstrap.com/)). MIT (npm metadata) [V].
- **16×16** viewBox, filled outlines (non-editable stroke); `-fill` suffix variants; SVG, sprite, webfont, Figma.
- **Verdict:** broad, practical coverage, and its category list is a useful checklist for concept harvesting. Stylistically generic.

## Fluent UI System Icons
- ~20,000 SVGs across sizes 10–48 and styles Regular / Filled / Light / Color; 1.1.347, 2026-11-18 [V] ([GitHub](https://github.com/microsoft/fluentui-system-icons)). Unique concepts ~2,000+ [U].
- Drawn as filled outlines with a soft, rounded, friendly geometry; **per-size masters**; `_ltr`/`_rtl` direction metadata, `directionType: unique|mirror` [V].
- Naming: `ic_fluent_{name}_{size}_{style}` / `{name}-{size}-{style}`. MIT. Packages: npm `@fluentui/svg-icons`, `@fluentui/react-icons`, Android Maven, CocoaPods, Flutter.
- **Verdict:** copy the **RTL mirroring metadata** (`mirror` vs `unique`) into Castalia's concept schema. Its per-size masters (20/24/28/48) back up the Display master decision.

## Hugeicons
- Free: 4,600+ Stroke Rounded icons (`@hugeicons/core-free-icons` 4.4.0, 2026-10-28, MIT) [V] ([GitHub](https://github.com/hugeicons/hugeicons-react)); the Iconify mirror lists 6,114. Pro: 60,000+ across 9 style combos: Stroke/Solid in Rounded/Standard/Sharp, plus Twotone, Duotone, Bulk [V] ([hugeicons.com](https://hugeicons.com/)).
- 24 grid, **1.5 stroke**, round caps/joins, squircle-ish "superellipse" containers (`home-01` is a single smooth blob) [V raw].
- Distribution: React, RN, Vue, Angular, Svelte, Flutter, WordPress, VS Code, Figma, Framer, CDN.
- **Recognisable by:** squircle softness and the style-variant matrix.
- **Verdict:** proves volume plus styles is crowded territory. Castalia's edge has to be craft and rules, not style count. Avoid squircle-blob containers, which read as Hugeicons/Solar.

## Untitled UI icons
- Free 1,100+ line icons, Pro 4,600+ in 4 styles (line, duocolor, duotone, solid) [V] ([free icons](https://www.untitledui.com/free-icons)). npm `@untitledui/icons` 0.0.23, MIT [V]; Pro is in the private `@untitledui-pro/icons`.
- 24×24, **2px stroke** [V via Untitled UI docs/search excerpt ([react docs](https://untitledui.com/react/docs/icons))]; round caps [U].
- **Verdict:** a Figma-first, SaaS-dashboard look and close to Lucide. Shows that a design-system-bundled icon set sells; nothing stylistic to borrow.

## Streamline (Core free)
- Core is on a **14px grid with a 1px stroke** [V via [Streamline blog "Core"](https://blog.streamlinehq.com/core) / search excerpt]. Free counts conflict across Streamline's pages (≈1,000 per style vs "7,000 free"). Iconify lists `streamline` 3,000 (Core-derived), plus `streamline-plump`, `-flex`, `-sharp`, `-ultimate` and `-freehand` free sets [V].
- Free sets are **CC BY 4.0 (attribution required)** [V Iconify + jsDelivr].
- Families: Core (Line/Solid/Duo/Flat/Pop/Neon), Flex, Plump, Sharp ("brutal"), Ultimate, Freehand [V partial].
- Craft writing: [grids & keyshapes](https://blog.streamlinehq.com/grids-and-keyshapes) explains circle-vs-square optical sizing.
- **Verdict:** shows that an odd small grid (14) plus a 1px stroke gives a tight, precise feel. Its many "families" make it a catalogue rather than one voice.

## Carbon (IBM)
- ~2,644 icons (Iconify), `@carbon/icons` 11.92.0, 2026-11-04, Apache-2.0 [V].
- **32×32 artboard, 2px padding, 2px stroke** (1.5 allowed for complex detail); used at 16/20/24/32 [V via [IBM contribute](https://www.ibm.com/design/language/iconography/ui-icons/contribute) / search excerpt]. Drawn as filled outlines with flat (butt) ends and squared detail [V raw `carbon/home.svg`].
- Separate **pictogram** system (48+, thinner, slab-like square caps) [V excerpt].
- **Recognisable by:** engineering-grade flat terminals and IBM Plex-like geometry.
- **Verdict:** a good model for the "icon vs pictogram" split, which maps to Castalia's UI vs Display. Avoid flat terminals combined with square corners (reads as IBM).

## Simple Icons (brands)
- 3,472 brands; 16.38.1, 2026-11-22; CC0 for the SVG data, while the marks remain trademarks [V].
- Rules: viewBox 24, **one `<path>`**, centred, scaled to **touch at least two sides**, monochrome; gaps preferred at **0.5px** where a mark needs separation; metadata `title`, `hex` (uppercase, no `#`), `source` (required), `guidelines`, `license` (SPDX or custom) [V] ([CONTRIBUTING](https://github.com/simple-icons/simple-icons/blob/develop/CONTRIBUTING.md)).
- **Forbidden brands:** Amazon/AWS, BP, Disney/Marvel, IOC, Mattel, Microchip, **Microsoft (incl. LinkedIn, C#, Playwright, VS)**, Twilio, **Oracle (incl. Java)**, Yahoo [V]. Also absent on 2026-11-23: `openai`, `ibm`, `cohere`, `xai`/`grok`, `tencent` [V Iconify slug check; reasons unverified].
- Disclaimer: no liability for trademark actions; users must obtain their own permissions [V] ([DISCLAIMER](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md)).
- **Verdict:** copy its metadata schema and sourcing discipline wholesale. Note that Castalia pads to the 24 grid, whereas Simple Icons touches the edges. See landscape.md §4.

## Other libraries with real traction

| Library | Why included | Key facts [V unless noted] | Lesson |
|---|---|---|---|
| **Solar** (480 Design) | The most widely used set with a systematic **Broken** style; big Figma/Iconify usage | ~1,200 icons × 6 styles (9,576 SVGs), 24 grid, 1.5 stroke, CC BY 4.0 ([Iconify](https://icon-sets.iconify.design/solar/)) | Direct precedent for B "breathing gaps" (landscape.md §2) |
| **Iconsax / Vuesax** | ~1,000 × 6 styles including **Broken**; very popular in mobile UI kits | Non-standard licence: no resale and no use in templates/UI kits; attribution required ([docs](https://docs.iconsax.io/faqs/key), [issue](https://www.github.com/lusaxweb/iconsax/issues/10)) | Same: Broken is a known style word |
| **Iconly** | Free set with a **Broken** style (Light/Bold/Bulk/Two-tone/Broken) | ~120–500 free icons, 24 grid [U counts] ([Product Hunt](https://www.producthunt.com/p/ui-8/iconly-2-essential-icons)) | Same |
| **Font Awesome 7** | Largest commercial icon business | 2,000+ free; 61,764 icons / 27 styles in Pro ([fontawesome.com/icons](https://www.fontawesome.com/icons)); v7 shipped mid-2025 | Style packs equal a revenue model; not Castalia's game |
| **MingCute** | 4,500+ SVGs, popular in Iconify/Figma, Apache-2.0 | line/fill pairs, rounded filled-outline geometry | Generic |
| **Octicons** (GitHub) | Dev-ecosystem standard; 16 and 24 sizes | 19.42.0; 16 grid, 1.5 stroke via outlines | Dev-pack reference concepts |
| **GitLab SVGs** | Unusually explicit published construction rules | 16 grid, 14 live, **1.5 stroke**, round caps by default but **square caps for clipping/layering**, miter joins for "joined separate objects" (clock hands), radius table for centred strokes (2px inside = 1.25 centred), 15° angle increments, gaps ≥1 (2 preferred) ([design.gitlab.com](https://design.gitlab.com/product-foundations/iconography)) | Best public rulebook to borrow from |
| **Central Icon System** | Parametric commercial set: one design across join × fill × radius × stroke | Packages `@central-icons-react/<round/square>-<filled/outlined>-radius-<0-3>-stroke-<1/1.5/2>` ([npm](https://npmjs.com/package/@central-icons-react/round-filled-radius-2-stroke-1)) | Proves **corner radius is already a tunable parameter**; a "signature corner" has to be about *which* corner, not *how round* |
| **Lordicon** | Market leader in animated icons | 49,000+ animated, 9,700+ free; Wired/System/Doodle families; After Effects → Lottie; states Intro/Hover/Morph/Loop; `@lordicon/element` 3.0.2 ([lordicon.com](https://lordicon.com/)) | See landscape.md §2 (motion) |
| **useAnimations** | Long-running open animated set | 300 Lottie icons; v3 ships an 8 kB player (no lottie-web); `strokeColor=currentColor`; MIT; 3.1.1, 2026-10-11 ([GitHub](https://github.com/useAnimations/react-useanimations)) | Same |
| **line-md** | Animated SVG (SMIL) Material-style line icons | 1,218 icons, MIT (Iconify) | Pure-SVG draw-on is viable without JS |
