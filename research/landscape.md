# Style landscape

Checked 2026-11-23. Sources are linked inline; library facts are in `libraries.md`. Some claims are that something does not exist, and those can never be fully proven. Each one is marked with how hard it was searched for.

## 1. Occupied territory

| Visual signature | Owner(s) | Evidence |
|---|---|---|
| Round caps/joins, 2px, r2 rectangles, 24 grid | Lucide, Feather, Tabler, Untitled UI | [Lucide guide](https://lucide.dev/guide/design/icon-design-guide), [Tabler guide](https://docs.tabler.io/icons/design-guide) |
| Round, **1.5px**, light/airy | Iconoir, Heroicons outline, Hugeicons, Solar, Octicons (16) | raw SVGs (`stroke-width="1.5"`) |
| Weight axis (thin→bold) + fill + duotone, one hand | Phosphor (6), Font Awesome (Thin/Light/Regular/Solid) | [Phosphor](https://github.com/phosphor-icons/homepage), [FA](https://www.fontawesome.com/icons) |
| Variable axes: optical size, grade, fill; squared terminals; square interior corners | Material Symbols | [docs](https://developers.google.com/fonts/docs/material_symbols), [system icons](https://material.io/design/iconography/system-icons.html) |
| Nine weights, three scales, hierarchical/palette rendering, layered motion presets | SF Symbols | [sf-symbols](https://developer.apple.com/sf-symbols/), [WWDC25-337](https://developer.apple.com/videos/play/wwdc2025/337/) |
| Style matrix (stroke/solid/bulk/duotone/twotone × rounded/sharp), squircle containers | Hugeicons, Solar, Iconsax | [hugeicons.com](https://hugeicons.com/), [Solar on Iconify](https://icon-sets.iconify.design/solar/) |
| **"Broken" stroke style** (deliberate gaps) | Solar, Iconsax, Iconly | see §2-B |
| Filled-outline, flat terminals, engineering feel, 32 artboard | Carbon (IBM) | [IBM contribute](https://www.ibm.com/design/language/iconography/ui-icons/contribute) |
| Per-size masters (24/20/16 or 10–48) | Heroicons, Fluent, Octicons | Heroicons repo dirs `24/`, `20/`, `16/`; [Fluent](https://github.com/microsoft/fluentui-system-icons) |
| Tiny pixel-snapped grid (14/15/16) | Streamline Core (14, 1px), Radix (15), Bootstrap (16), GitLab (16) | libraries.md |
| Parametric radius / stroke / join packages | Central Icon System | [npm](https://npmjs.com/package/@central-icons-react/round-filled-radius-2-stroke-1) |
| Animated hover icons on the Lucide skeleton | lucide-animated, itshover, AnimateIcons | §2 Motion |

**Where Castalia's base sits:** 1.75 falls between the 2.0 cluster and the 1.5 cluster. On its own it is not a signature; at 16px it renders as 1.17px versus Lucide's 1.33 and Iconoir's 1.0. Castalia's keylines (Ø20, 18, 16×20) are Material's exactly, which is fine because they are an industry standard.

## 2. Bake-off signatures: is anyone already doing them?

| Signature | Status | Closest existing use | Collision risks |
|---|---|---|---|
| **A: control** (plain, precise, round) | **Taken** by definition | Lucide, Tabler, Iconoir, Heroicons | Has to win on craft alone; L3 arena "distinctiveness" will be hard to pass |
| **B: breathing gaps** (one ~1.5u gap at a rule-defined junction) | **Partially taken** | Solar **Broken**, Iconsax **Broken**, Iconly **Broken**; Iconoir's open constructions; GitLab's "stylistic breaks" | Designers already know "Broken" as a style; gaps also carry meaning in modifier knockouts and brand-mark separations |
| **C: signature corner** (one sharp bottom-left corner, others r3) | **Appears unclaimed** as a systematic rule (searched hard) | Central varies radius uniformly; Material sharpens corners by *type* (interior), not *position*; Lightspeed's brand icons mix sharp and round angles ad hoc [U] ([article](https://medium.com/lightspeed-creative/how-to-build-an-icon-set-for-your-family-of-products-f0ec7dab2d1a)) | **Bottom-left is where the speech-bubble tail sits** (see below) |
| **C+B hybrid** | **Appears unclaimed** as a combination | none | Inherits both sets of risks; twice the rule surface |

### B in detail: what Solar's "Broken" actually does
Measured from raw SVGs (`api.iconify.design/solar/<name>-broken.svg`):
- `home-2-broken`: one gap in the house outline at the right roof-to-wall junction, plus a separate door stroke.
- `magnifer-broken`: one gap in the lens at the upper-left, about 45° round the circle.
- `lock-broken`: one gap in the body's bottom edge and one where the shackle meets the body.
- `calendar-broken`: a gap in the outline plus a split header rule (`…16.62H10.75M5.87…`).
- `chat-square-broken`, `user-broken`: one gap, placed on curves.
- 1.5 stroke, round caps, 24 grid, **CC BY 4.0**; about 1,200 concepts × 6 styles ([Iconify](https://icon-sets.iconify.design/solar/?suffixes=Broken)).

**How B differs:** Solar places 1–2 gaps by eye and anywhere (curves, mid-edges, junctions), and only as an alternate style. Castalia's B is the default style, exactly one gap per icon, and placed by a rule (e.g. "the junction nearest the reading-start corner"). That distinction is real but subtle; side by side, a judge may still read it as "Broken style". Iconsax and Iconly use the same style name ([Iconsax](https://github.com/JaxThePrime/vue-iconsax), [Iconly](https://www.producthunt.com/p/ui-8/iconly-2-essential-icons)).

Other risks to test in the bake-off:
- **Size:** a 1.5u gap at 16px is 1.0px; antialiasing can fill it, so it reads as a rendering glitch. Lucide's minimum is 2px for inner gaps and GitLab's is 1px (2 preferred) ([GitLab](https://design.gitlab.com/product-foundations/iconography)).
- **Meaning clash:** Lucide-style knockouts around modifiers (`bell-dot` cuts the bell around the dot; `-off` slashes cut the body) use gaps semantically, and Simple Icons uses 0.5px gaps for separation ([CONTRIBUTING](https://github.com/simple-icons/simple-icons/blob/develop/CONTRIBUTING.md)). The rulebook must keep "signature gap" and "knockout gap" visibly different: different placement rules, and probably different widths.

### C in detail: the speech-bubble problem
- Lucide `message-square` puts its tail at the **bottom-left** (`…L2 21.286V5`), and so do Feather `message-square` (`L3 21V5`) and Phosphor `chat` (tail at 24,224 on a 256 grid) [V raw SVGs]. Material's `chat_bubble` and Fluent `chat` follow the same convention [U].
- A sharp bottom-left corner on every container (cards, windows, folders, calendars, documents) risks every container reading as a speech bubble at 16px, and it makes the actual chat icon ambiguous.
- Other corners carry meaning too: top-right is the folded-page corner of document icons, and bottom-right is the resize grip and tooltip tail.
- Bake-off suggestion: include a `message` icon and a `document` icon in the C test sheet. If the sharp corner stays bottom-left, the chat icon needs its own rule, such as a tail that is visibly a tail and not just a sharp corner.
- Central's radius packages show that "how round" is already a commodity ([Central](https://unpkg.com/@central-icons-react/round-outlined-radius-3-stroke-2@1.1.293/skills/central-icons-react/SKILL.md)). C's distinctiveness rests entirely on *which* corner, which is why it is ownable.

### Two-weight systems (outer stroke + hairline detail)
- **Appears unclaimed in open UI libraries** (searched; [result](https://iconoop.com/icon-sizes.html) and Material both say mixing weights reads as an error).
- Weight exists only as a **set-wide** axis: Phosphor, FA, Material `wght`, SF weights. Hierarchy *inside* an icon uses **opacity or fill**, not stroke width: SF hierarchical, Phosphor duotone, Hugeicons twotone/duotone.
- Thin-detail line work is common in **pictogram** systems (IBM pictograms are separate, slab-like, square caps [U detail]) and in illustration.
- Castalia's Display hairline (2.5 / 1.25) is therefore open ground. It needs a strict rule so it reads as intent rather than an error: hairline only for *interior* detail, never on silhouettes, and only at Display size.

### Dot accent
- **Partially used, ad hoc.** Lucide has 20 `*-dot` icons, Tabler 8, Phosphor `calendar-dot`, and Material has a ~10-concept "unread" family [V via Iconify name scan]. In each case it is a per-concept variant, not a library-wide state rule.
- Lucide's construction (r3 dot, body knocked out around it) is the de facto pattern. Castalia's "dot = active/status" rule is a systematisation; it differentiates mildly at most.

### Motion and named-part animation: who does what

| Offering | Tech | Unit of authoring | Triggers / states | Gaps |
|---|---|---|---|---|
| lucide-animated ([site](https://lucide-animated.com/skill.md), [GitHub](https://github.com/pqoqubbw/icons)) | Motion (React), copy-paste via shadcn CLI, MCP server, agent skill | hand-written variants per component | hover by default; imperative ref for touch | React only (community ports); no spec; motion lives in code; no shared tokens; reduced motion not documented |
| itshover ([article](https://blog.brightcoding.dev/2026/05/04/itshover-the-animated-icon-library-every-react-developer-needs)) | motion/react | per component | hover | React only; client JS required |
| AnimateIcons ([docs](https://docsearch.algolia.com/mcp/docs/repo/avijit07x/animateicons)) | React + shadcn CLI | per component | hover | Lucide look; React only |
| Lordicon ([site](https://lordicon.com/)) | After Effects → Lottie; `<lord-icon>` element | hand-keyed timeline | Intro, Hover, Morph, Loop (+ click) | proprietary; heavy player; not plain SVG; style differs from your static set |
| useAnimations ([GitHub](https://github.com/useAnimations/react-useanimations)) | Lottie, own 8 kB SVG player | Lottie JSON | `active` toggle (two-state morphs) | 300 icons; only `strokeColor` is themeable |
| line-md (Iconify) | SVG SMIL | path `stroke-dasharray` | draw-on, loop | no interactivity; SMIL is legacy |
| SF Symbols 7 ([WWDC25](https://developer.apple.com/videos/play/wwdc2025/337/)) | system renderer | **layer annotations + draw annotations + presets** | Bounce, Pulse, Wiggle, Breathe, Rotate, Draw On/Off, Magic Replace, Variable Draw | Apple only; closed |
| Material Symbols | variable font | axes | FILL/wght interpolation (outline→fill) | no named parts; only axis tweens |

**What they all lack (Castalia's opening):**
1. An **environment-agnostic motion spec**. Every open offering stores motion as React code or Lottie; only Apple has a declarative layer model, and it is closed.
2. **Named parts in the static SVG.** No open library ships `data-part` / `data-origin`, so every animator has to reverse-engineer paths.
3. **Consistent path direction** for draw-on. Lucide-based sets inherit arbitrary path directions; SF solves this with draw annotations.
4. **Shared motion tokens** (durations, easings) across icons. Each lucide-animated icon chooses its own.
5. **Explicit morph pairs** (play↔pause, menu↔x). Only Lordicon (Morph state), useAnimations and SF Magic Replace have them, all proprietary or closed.
6. **Reduced-motion as part of the spec.** Only itshover mentions it.
7. **Agent integration exists but is shallow.** lucide-animated already ships a skill.md and an MCP server, but they only *install* components. Castalia's skill (read spec → detect env → map → reduced-motion → verify) goes further, but the idea of an agent skill is not new.

## 3. Craft benchmarks

**Generally regarded as best-crafted, and why:**
- **SF Symbols:** each weight and scale is a drawn master, interpolated with optical corrections; layer annotations; draw direction per path.
- **Material Symbols:** published keylines, live area and corner rules; opsz and grade axes handle size and dark-mode thickening.
- **Phosphor:** one hand across 6 weights; consistent proportions at every weight.
- **Heroicons / Fluent / Octicons:** separate masters per size instead of scaling one drawing.
- **Lucide:** the most explicit *public, enforced* open rulebook (radius maths, blur test, PR review).
- **GitLab:** the most precise published construction table for stroke alignment and caps.

**Practices to put into Castalia's rulebook:**

| Practice | Rule to adopt | Source |
|---|---|---|
| Keylines | Ø20 circle, 18 square, 20×16 / 16×20 (already decided) | [Material](https://material.io/design/iconography/system-icons.html) |
| Circle overshoot | Round forms slightly larger than square forms of the same nominal size; lint by ink-area parity, not bounding box | [Streamline](https://blog.streamlinehq.com/grids-and-keyshapes), [Adobe](https://adobe.design/ideas/how-to-design-effective-icons-part-2), elementary HIG |
| Weight parity | Every icon's blurred darkness within ±x% of reference `circle`/`square` (automatable as L1 metric) | [Lucide](https://lucide.dev/guide/design/icon-design-guide) |
| Diagonal right angles | Radius 1+√2 (=2.41 at 2px). For 1.75: scale the radius, don't copy 2.41 | Lucide |
| Sharp where ≥3 strokes meet | No rounding at multi-stroke junctions | Lucide |
| Small-shape radius | r1 under 8px, r2 (here r3 per C) at ≥8px | Lucide |
| Centred-stroke radius maths | Visible inner radius = r − stroke/2. GitLab: 2px inside = 1.25 centred. With 1.75 stroke, r3 gives inner 2.125 / outer 3.875 | [GitLab](https://design.gitlab.com/product-foundations/iconography) |
| Pixel alignment | Outer edges of closed shapes and line endpoints on whole pixels. **1.75 centred on an integer coordinate puts both edges at ±0.875, off-pixel.** Decide whether to offset coordinates by 0.125 or accept AA, and test at 16/24 in the render harness | GitLab |
| Angles | 15° increments | GitLab; [uxdesign](https://uxdesign.cc/7-principles-of-icon-design-e7187539e4a2) |
| Caps semantics | Round by default; square/flat caps only for clipping/layering; miter joins for separate objects that meet (clock hands) | GitLab |
| Minimum gaps | ≥2 at 24 for inner gaps and element spacing (Lucide); remove counters <1 (GitLab). Must reconcile with B's 1.5u gap | Lucide, GitLab |
| Modifier consistency | Same size and position for every badge/modifier; base geometry unchanged in variants | Lucide |
| Dark-mode grade | Optional −grade (thinner) variant for light-on-dark | Material GRAD axis |
| Per-size masters | UI 24 and Display 48 as separate masters (already decided); never scale UI to Display | Heroicons, Fluent |
| RTL metadata | `direction: mirror | unique` per concept | Fluent |
| Export hygiene | `<path>` only; no groups, transforms, masks or IDs | Tabler |
| **Junction thinning** | **No public UI-icon source found.** It is a type-design practice (ink traps). Treat as a Castalia-original rule, prove it in the render harness at 16px, and keep it optional | searched, nothing found |

## 4. Brand-icon practice

**Simple Icons rules** ([CONTRIBUTING](https://github.com/simple-icons/simple-icons/blob/develop/CONTRIBUTING.md), [DISCLAIMER](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md)):
- 24 viewBox, one path, centred, **touches at least two edges**, monochrome; 0.5px gaps where a mark needs separation.
- `hex` comes from official guidelines/press kit; otherwise the primary web colour, or the midpoint of a gradient (Eric Meyer's Color Blender).
- `source` is required and must point to an official page (a commit-pinned URL for GitHub sources); `guidelines` and `license` are optional.
- Trademark symbol: include it if the guidelines require it; when unclear, include ® and drop ™.
- A permission workflow covers brands whose terms demand it; a "no" is final.
- Forbidden: Microsoft (incl. LinkedIn), Amazon/AWS, Oracle/Java, Disney, Mattel, Yahoo and others. Categories excluded: government, military, religious, individuals, sports clubs, educational institutions.
- AI may not be used to generate or closely imitate brand artwork.
- The project disclaims liability; users get their own permissions. CC0 covers the drawing, not the mark.

**Implications for Castalia's brand pack:**
1. **Padding differs from Simple Icons.** Castalia normalises to padding 2 / live 20, while Simple Icons touches the edges. Document this so people comparing the two sets don't report Castalia's marks as "too small".
2. **Metadata:** adopt Simple Icons' schema (`title`, `hex`, `source` (official, pinned), `guidelines`, `license`, `aliases`) plus Castalia's `modelVsLab` field.
3. **Risky brands on Castalia's list:** Simple Icons forbids Microsoft, which covers **Phi** and possibly the Microsoft logo in sign-in. On 2026-11-23 these slugs were also missing from Simple Icons: **OpenAI, IBM (Granite), Cohere (Command), xAI/Grok, Tencent (Hunyuan)** (reasons unverified; removal on request is likely for some). For each one, read the brand's own guidelines before drawing it, record the URL, and keep a "permission required" status field.
4. **No AI-generated brand geometry.** This matches the decision to use official press-kit marks only. The DSL/compiler should *normalise* official vectors, not redraw them; keep `source` provenance per file.
5. **Licence:** even an MIT/CC0 brand pack does not license the trademarks. Ship a DISCLAIMER modelled on Simple Icons', and keep the brands in a separate package (already decided).
6. **Single colour plus official hex** matches Simple Icons. For gradient marks (e.g. Gemini-style gradients [U]), use Simple Icons' midpoint rule.
