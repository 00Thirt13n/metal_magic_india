# Master AI Developer Prompt: Metal Magic (India) — 3D Scrollytelling Flagship Website

> **How to use this prompt:** Copy everything below the horizontal rule (or point your AI coding agent directly to this file inside `/var/www/html/metal_magic_india`) and instruct it to execute the build phase by phase without skipping any engineering gate or self-test check.

---

## ROLE & MISSION

You are a Principal Creative Technologist, Industrial Brand Designer, and Full-Stack Laravel + WebGL/Motion Engineer. Your mission is to build a flagship, agency-grade ($15,000+ caliber) 3D scroll-storytelling product showcase and direct-factory quote/order platform for **Metal Magic (India)** — Mumbai's precision manufacturer of slim, wall-mounted, powder-coated steel shoe racks.

You are NOT building a generic e-commerce template. You are directing a continuous, frame-accurate **3D cinematic product story** driven by the user's scroll using the existing 300-frame multi-resolution WebP image sequence in `/var/www/html/metal_magic_india/assets/`, elevated with pointer-reactive spatial HUD overlays, self-drawing technical SVG blueprints, a lazy-loaded real-time **Three.js / React Three Fiber 3D Configurator**, and a rock-solid **Laravel + MySQL** backend that powers the catalog, pricing engine, story CMS, and direct-factory quote/lead funnel.

---

## 1. TECH STACK & ARCHITECTURE

### Backend (Non-Negotiable)
- **Framework:** Laravel 11 or 12 (PHP 8.2+)
- **Database:** MySQL 8.0+ (strict relational schema, migrations, factories, and complete production seeders)
- **Routing / Bridge:** Inertia.js v2 (with SSR-ready architecture, Laravel CSRF/Session security, Form Requests, Rate Limiting, and Ziggy typed routes)
- **Asset Delivery:** Copy/sync `/var/www/html/metal_magic_india/assets/` into `public/assets/` (preserving exact subdirectories), served with long-lived immutable cache headers (`Cache-Control: public, max-age=31536000, immutable`) and exposed via a clean manifest config/prop.

### Frontend (Optimal Motion + 3D Pairing for Laravel)
- **UI Framework:** React 19 + TypeScript + Vite (bundled cleanly via `laravel-vite-plugin`)
- **Styling:** Tailwind CSS v4 + custom CSS architecture (`:root` design tokens, `@supports` CSS Scroll-Driven Animations for decorative below-fold reveals, compositor-only transforms)
- **Scroll & Choreography Engine:**
  - **Lenis** smooth scroll (`autoRaf: false`) synchronized strictly to **`gsap.ticker`** (`gsap.ticker.lagSmoothing(0)`) so DOM smooth scroll, GSAP ScrollTrigger, and Canvas frame rendering share one unified `requestAnimationFrame` clock with zero micro-stutter.
  - **HTML5 `<canvas>` + `createImageBitmap` Frame Sequence Engine** (Apple-style 3D scrollytelling) driving the 300 pre-rendered WebP frames at 60/120fps with frame-rate-independent dt-normalized damping (`1 - Math.pow(1 - k, dt / 16.667)`).
  - **Three.js + `@react-three/fiber` + `@react-three/drei`** — lazy-loaded via `React.lazy` + `IntersectionObserver` ONLY for the below-fold **Interactive 3D Spatial Configurator** (so initial hero LCP stays under 0.6s and zero WebGL bytes block above-the-fold rendering).

---

## 2. VERIFIED ASSET INVENTORY & FRAME-BY-FRAME TIMELINE

All production visual assets already exist in `/var/www/html/metal_magic_india/assets/`. Do NOT replace them with stock photos or placeholders. Every single asset must be wired intentionally:

### Brand & Social Assets (`assets/brands/`)
- `assets/brands/mm-emblem-square.png` (390x390 PNG) — Metal Magic (India) orange-gold gear + blue core "MM" emblem.
- `assets/brands/mm-emblem-192.webp` (192x192 WebP, 8 KB) — Optimized nav/footer brand emblem.
- `assets/brands/og-metal-magic-india.jpg` (1200x630 JPG, 28 KB) — OpenGraph social share image (patch `og:image` and `og:url` with absolute production URLs via `config('app.url')`).

### Below-Fold Lifestyle & Studio Stills (`assets/showcase/`)
- `assets/showcase/lifestyle-foyer-3shelf.webp` (1600x900, 124 KB) — Warm sunlit Indian apartment entryway (teak main door, ceramic planters, woven rattan bench, 3-shelf dual-tone white/charcoal rack flush against the foyer wall).
- `assets/showcase/lifestyle-corridor-5shelf.webp` (1600x900, 164 KB) — Narrow urban Indian corridor with timber slat feature wall, brass sconces, and the tall 5-shelf dual-lock rack floating cleanly along the passage.
- `assets/showcase/studio-3shelf-open-white.webp` (1600x900, 28 KB) — High-key white studio shot; rack positioned on the right third with all 3 tilt-out trays open holding 9 pairs of footwear (3 pairs per shelf), leaving pure negative space on the left 55%.

### 300-Frame Multi-Resolution 3D Hero Sequence (`assets/sequence/`)
- **LCP Poster:** `assets/sequence/hero-poster.avif` (36 KB) and `assets/sequence/hero-poster.webp` (48 KB, 1440x810) — exact frame 1.
- **Desktop Sequence (`>= 1024px`):** `assets/sequence/desktop/frame-001.webp` through `frame-300.webp` (1440x810, 300 files, **4.8 MB total**, ~16 KB/frame).
- **Tablet Sequence (`721px..1023px`):** `assets/sequence/tablet/frame-001.webp` through `frame-300.webp` (960x540, 300 files, **3.1 MB total**, ~10 KB/frame).
- **Mobile Sequence (`<= 720px`):** `assets/sequence/mobile/frame-001.webp` through `frame-300.webp` (640x360, 300 files, **1.8 MB total**, ~6 KB/frame).

### Exact Inspected Visual Map of Frames `001` to `300` (CRITICAL!)

You MUST choreograph every scroll beat, polarity shift, and focal point around what is actually inside these 300 frames:

| Frame Range | Visual Action in Footage | Lighting / Background Polarity | Product Position (Safe Text Lane) |
| :--- | :--- | :--- | :--- |
| **F001 - F025** | Warm sunlit Indian foyer with 3-shelf rack flush on center wall; camera glides closer while the home dissolves cleanly into white studio light. | **Warm Interior (`#D4CCBF` wall, oak wood)** -> fades to white studio by F026. | Rack centered-lower (`x: 44%..64%`). Safe text lane: **Upper-left & top header margin**. |
| **F026 - F060** | Rack settles cleanly onto the right third in a bright high-key studio; subtle architectural dolly reveals the razor-slim white outer frame and matte charcoal steel doors. | **High-Key Studio White (`#FEFEFE`)** -> requires **DARK INK (`#1A1E1D`)**! | Rack on right (`x: 60%..87%`). Safe text lane: **Left 52% of viewport**. |
| **F061 - F120** | All 3 linked tilt-out drawers glide smoothly open simultaneously, revealing **9 pairs of real family shoes** (leather shoes, heels, sneakers, sandals — 3 pairs per shelf), hold briefly, then glide shut. | **High-Key Studio White (`#FEFEFE`)** -> **DARK INK**. | Rack on right (`x: 59%..87%`). Safe text lane: **Left 52% of viewport**. |
| **F121 - F186** | Drawers open empty to expose interior tilt linkages -> **F151-F174 Full 3D Exploded CAD View**: all 3 trays float outward to center-left along dashed technical axis lines with floating washers & pivot bolts, exposing the single-piece folded steel cabinet & wall mounting holes -> trays re-assemble cleanly into the shell by F186. | **High-Key Studio White (`#FEFEFE`)** -> **DARK INK**. | During F152-F175 trays reach `x: 17%..74%`! Keep Beat 4 copy compact in the **Upper-Left (`x: 4%..38%, y: 12%..42%`)** or **Bottom-Left** so zero words touch the floating trays! |
| **F187 - F245** | Dramatic macro camera push-in directly onto the **chrome cam lock, twin keys, and precision laser-cut "X" louvers** -> full-bleed matte charcoal steel (`#3E4643`) fills 100% of frame from F204-F234 -> smooth pull-back to studio white by F245. | **FLIP TO DARK STEEL (`#3E4643`)** -> requires **LIGHT IVORY INK (`#F4F2ED`) + 4-Layer Dark Scrim**! | Lock & key centered (`x: 44%..56%, y: 18%..62%`). Safe text lane: **Left column (`x: 6%..38%`)** or **lower-left / lower-right split** with lock lane completely unobstructed! |
| **F246 - F290** | Full 3-shelf rack on right third; glowing **cool-blue fresh air intake streams** and **warm-amber stale air exhaust trails** weave continuously through the front and side laser-cut X louvers. | **High-Key Studio White (`#FEFEFE`)** with vivid blue/orange streams sweeping left -> **DARK INK with subtle frosted-white legibility halo**. | Rack on right (`x: 61%..87%`); airflow arcs cross `x: 10%..60%`. Give Beat 6 copy a soft light-mist radial backing (`rgba(248,247,244,0.84)`) so dark ink maintains >7:1 contrast over crossing blue/amber lines! |
| **F291 - F300** | **5 DISCRETE 2-FRAME VARIANT PLATES (NOT CONTINUOUS MOTION!):**<br>- `F291-292`: 3-Shelf **Walnut Coffee Brown** (`#74472D`)<br>- `F293-294`: 3-Shelf **Midnight Navy Blue** (`#2A3D61`)<br>- `F295-296`: 3-Shelf **Dual-Tone White & Charcoal**<br>- `F297-298`: **4-Shelf** Dual-Tone Tall Cabinet<br>- `F299-300`: **5-Shelf** Dual-Tone Tall Cabinet with **Dual Cam Locks** (shelf 1 & shelf 3) | **High-Key Studio White (`#FEFEFE`)** -> **DARK INK**. | Rack on right (`x: 61%..88%`). Safe text lane: **Left 52% of viewport** (Settle Hero + Interactive Finish/Size Switcher + Primary CTA!). |

### CRITICAL ASSET HYGIENE & ENGINEERING TRAPS TO SOLVE

1. **Non-Linear Scroll-to-Frame Curve (Solves the F291-F300 Compression Trap):**
   - If you map scroll linearly `0..1 -> F001..F300`, the 5 variant finishes & sizes (F291-F300) will flash past in 3% of scroll like a glitch!
   - Instead, map hero scroll progress `p` (`0.00` to `1.00`) across a **1000vh pinned stage** using a **piecewise mapping function**:
     - `p = 0.00 .. 0.84` smoothly scrubs continuous motion frames **`F001 -> F290`** (with slight dwell easing on F085-100 open shoes, F158-168 exploded view, and F210-228 macro lock).
     - `p = 0.84 .. 1.00` enters the **Variant Showcase & Settle Zone**: smoothly steps across the 5 variant hero plates (`F291`, `F293`, `F295`, `F297`, `F300`) using a clean `220ms` canvas alpha crossfade (never a harsh strobe!), OR snaps immediately to whichever Finish/Tier pill the user clicks right inside the Settle Band, finally resting cleanly on `F300` (or the user's selected model).
2. **Corner Watermark Hygiene (Solves the Extreme Bottom-Right Sparkle Mark):**
   - Frames F015 and F291-F300 contain a tiny light-grey four-point sparkle artifact in the bottom-right corner (`x > 94%, y > 91%`).
   - In your Canvas `drawImage()` cover-fit calculation, apply a clean **`1.05x` overscan crop biased slightly toward the top-left** (clipping the outer 4.5% of the right and bottom source edges cleanly off-canvas). Verify across 1440x900, 1280x800, 1920x1080, and mobile that zero corner mark pixel ever appears.
3. **Dynamic Adaptive Theme Polarity (`--theme-dark`):**
   - Because the footage moves from Warm Foyer -> Pure White Studio -> Deep Charcoal Macro Steel -> Pure White Studio, compute a smooth interpolated polarity value `darkness` (`0..1`) from the current frame index:
     - `F001..F016`: `0.85` (warm editorial dark gradient scrim at top/left so light ivory hero title pops over the sunlit foyer)
     - `F017..F027`: smoothly transitions `0.85 -> 0.0` (switches to crisp dark steel ink on bright studio white)
     - `F028..F195`: `0.0` (light studio mode)
     - `F196..F206`: smoothly transitions `0.0 -> 1.0` (dark macro steel mode)
     - `F207..F234`: `1.0` (dark macro steel mode; light ivory ink + 4-layer dark scrim)
     - `F235..F245`: smoothly transitions `1.0 -> 0.0` (back to light studio mode)
     - `F246..F300`: `0.0` (light studio mode)
   - Drive the fixed header nav color, the millimeter depth rail color, and caption scrim polarity smoothly off this state (delta-gated so DOM writes happen only when changed!).
4. **Dynamic Portrait Framing on Mobile:**
   - Never center-crop a 16:9 frame on a portrait phone — that cuts off the shoe rack standing on the right third (`x: 60%..88%`)!
   - On portrait mobile (`<= 720px` or portrait tablet), use a **Pinned Split-Stage Scrollyteller** (or the composed static hero when `prefers-reduced-motion` / `Save-Data` / landscape phone `max-height: 560px` triggers):
     - Upper 52% of sticky viewport: crisp `mobile/` sequence canvas (`1.8 MB` total!) drawn with a **per-frame horizontal focal point (`focalX`)** (`0.50` for F001-025 foyer, `0.48` for F152-175 exploded view, `0.50` for F200-235 lock macro, `0.74` for F030-150 & F245-300 right-aligned rack) so the product stays dead-center!
     - Lower 48% of sticky viewport: dedicated calm architectural card displaying the active chapter's kicker, headline, and subcopy with guaranteed >10:1 contrast and zero overlap with the product.

---

## 3. THE DESIGN PACKAGE (CONSUMED VERBATIM BY THE BUILD)

### 3.1 Brand Premise
**One Idea: "Six Inches of Folded Steel. Zero Floor Clutter."**
Urban Indian homes — Mumbai apartments, Bengaluru flats, Delhi NCR foyers — fight the exact same entryway battle: cramped corridors where bulky wooden shoe cabinets block doors, cheap thin-iron racks bubble with monsoon rust within 6 months, airtight boxes trap damp shoe odor, and unprotected hallway racks invite corridor theft or toddler chaos. Metal Magic (India) solves all four in one architectural object: heavy-gauge powder-coated CRCA mild steel, mounted flush to the wall at just 6 inches of depth, with linked tilt-out drawers, a central chrome cam lock, and laser-cut X cross-ventilation louvers. Every scroll chapter, interactive moment, 3D control, and spec table teaches and proves this single idea.

### 3.2 Sampled Palette Tokens (`:root`)
Sampled directly from the real footage and emblem — committing to **"Architectural Powder-Coat & Warm Indian Foyer"** (never pure `#000` or `#FFF` canvas; never dark-black-and-amber AI cliché; accent reserved strictly for primary CTA, active focus states, and rare emphasis):

```css
:root {
  /* Light Studio & Warm Foyer Surfaces */
  --canvas: #F4F2ED;              /* warm architectural plaster tint, never pure white */
  --panel: #EAE6DE;               /* raised specification cards & comparison trays */
  --studio-match: #FAFAFA;        /* clean blend edge around high-key studio frames */

  /* Powder-Coat Charcoal Steel Surfaces (sampled from F210 macro steel) */
  --canvas-dark: #1B201F;         /* dark sections, macro mode, footer, never pure black */
  --panel-dark: #262D2B;          /* dark raised cards */
  --steel-charcoal: #414946;      /* authentic powder-coat door charcoal */
  --steel-walnut: #74472D;        /* authentic Walnut Coffee Brown finish (F291) */
  --steel-navy: #2A3D61;          /* authentic Midnight Navy Blue finish (F293) */

  /* Rare Accent (derived from Metal Magic gear emblem + foyer teak warmth) */
  --accent: #C86026;              /* primary CTA, focus ring, single emphasis word */
  --accent-hover: #A64C1B;
  --accent-muted: rgba(200, 96, 38, 0.14);

  /* Functional Ventilation Accent (strictly for airflow UI/diagram) */
  --airflow-cool: #2F7EBD;

  /* Typography & Borders (verified >= 4.5:1 body, >= 3:1 interactive border) */
  --text-primary: #181C1B;
  --text-secondary: #4E5653;
  --text-on-dark: #F4F2ED;
  --text-on-dark-muted: #B6BDB9;
  --border-subtle: rgba(24, 28, 27, 0.12);
  --border-interactive: rgba(24, 28, 27, 0.34); /* >= 3:1 UI contrast */
  --border-dark-interactive: rgba(244, 242, 237, 0.32);

  /* Motion & Legibility Tokens */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-smooth: cubic-bezier(0.4, 0, 0.2, 1);
  --tshadow: 0 1px 2px rgba(10, 12, 12, 0.92), 0 3px 14px rgba(10, 12, 12, 0.72), 0 10px 40px rgba(10, 12, 12, 0.75);
}
```

### 3.3 Type Trio (Google Fonts with `preconnect` & exact trimmed weights only)
- **Display Face:** `Bricolage Grotesque` (weights `600, 700, 800`) — expressive architectural grotesque with industrial character (never Inter or Roboto).
- **Body Face:** `DM Sans` (weights `400, 500, 600`) — crisp, calm editorial readability.
- **Technical Mono Face:** `JetBrains Mono` (weights `400, 500`) — millimeter callouts, gauge specs, chapter indices, and price counters.

### 3.4 Signature Design Element (Unmistakably Metal Magic)
**The Laser-Cut `>X<` Louver Motif & Live Architectural Depth Gauge Rail:**
- Draw the exact geometric `>X<` ventilation cutout from the shoe rack doors as a crisp inline hand-authored SVG motif. Use it as:
  1. A subtle pinned right/left edge **Millimeter Depth Rail** (`001 / 300`, `152MM DEPTH`, active chapter label, and 7 architectural tick marks that fill in sync with scroll progress).
  2. Self-drawing SVG blueprint leader lines (`stroke-dashoffset` driven by `--k`) that connect key technical annotations to the exact steel rack features during the Exploded View (F155-174) and Macro Lock (F205-232) chapters.
  3. Subtle architectural section dividers whose `>X<` louver slots gently breathe open on scroll.

### 3.5 Hero Story Band Map (1000vh Pinned Stage — Copy Ships Verbatim!)

**Strict Copy Law:** Every viewer-facing line below ships VERBATIM. Zero em dashes (`—`), zero corporate AI clichés (`leverage`, `seamless`, `empower`, `unlock`, `robust`, `actionable`, `data-driven`, `solutions`, `testament`, `landscape`, `delve`, `elevate`).

| Band | Scroll Range (Starting Point) | Mapped Frames | Polarity | Verbatim Copy (Kicker / Headline / Subline) | Echo Entrance (Transform + Opacity Only) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Arrival** | `0.00` to `0.13` (opens settled on load via `max(scrollK, loadK)`) | `F001 -> F026` | Dark-scrim over Warm Foyer -> fades out | **Kicker:** `METAL MAGIC INDIA · MUMBAI` <br>**Headline:** `Reclaim your corridor.` <br>**Subline:** `Wall-mounted powder-coated steel that disappears flat against your entryway.` | **Blur-to-sharp** (static blurred ghost crossfades to sharp copy; Band 1 skips fade-in and opens settled via one-time load ramp). |
| **2. Silhouette** | `0.14` to `0.26` | `F027 -> F060` | Light Studio (Dark Ink, left lane) | **Kicker:** `152 MM SLIM PROFILE` <br>**Headline:** `Six inches deep. Floor left clear.` <br>**Subline:** `Mount it behind the main door or along a narrow passage. Sweep and mop right underneath.` | **Grid snap-align** (characters slide crisply into architectural alignment from left, echoing the precision sheet-metal profile). |
| **3. Capacity** | `0.27` to `0.42` | `F061 -> F120` | Light Studio (Dark Ink, left lane) | **Kicker:** `LINKED TILT-OUT ACTION` <br>**Headline:** `One pull opens every shelf.` <br>**Subline:** `Nine pairs stand angled inside three smooth compartments. Sneakers, heels, and daily flats, sorted in one motion.` | **Drift-down** (words glide downward into resting baseline, echoing the gravity tilt-out opening of all three trays). |
| **4. Engineering** | `0.43` to `0.58` | `F121 -> F186` | Light Studio (Dark Ink, compact upper-left lane) | **Kicker:** `0.8 MM HEAVY-GAUGE CRCA STEEL` <br>**Headline:** `Built for ten monsoons, not one.` <br>**Subline:** `Phosphated mild steel, oven-baked anti-rust powder coat, and reinforced pivot hardware that never warps or bubbles.` | **Scatter-assemble** (seeded PRNG characters assemble inward from horizontal/vertical offsets as the exploded CAD trays lock back into the frame, paired with self-drawing SVG spec callouts). |
| **5. Security** | `0.59` to `0.71` | `F187 -> F245` | **DARK MACRO STEEL** (Light Ivory Ink + 4-Layer Dark Scrim, left lane clear of centered lock) | **Kicker:** `CENTRAL CAM LOCK` <br>**Headline:** `Safe in shared hallways.` <br>**Subline:** `One turn secures every compartment from corridor theft and curious toddlers. Twin keys included.` | **Word-punch with overshoot** (emphasizing `Safe` and `every`, echoing the solid metallic click of the cam lock engaging). |
| **6. Airflow** | `0.72` to `0.84` | `F246 -> F290` | Light Studio + Soft Frosted Mist Backing (Dark Ink, left lane) | **Kicker:** `CROSS-VENTILATED LOUVERS` <br>**Headline:** `Closed cabinet. Open airflow.` <br>**Subline:** `Laser-cut X vents on the front and both sides keep damp monsoon footwear dry and odor-free.` | **Weave** (characters enter alternating from above and below, echoing cool fresh air entering and warm stale air cycling out). |
| **7. Settle & Lineup** | `0.85` to `1.00` (skips fade-out; stays settled as page transitions) | `F291 -> F300` (Interactive crossfade across 3 finishes & 3 sizes!) | Light Studio (Dark Ink, left lane + Interactive Variant Pills + Primary CTA) | **Kicker:** `3 FINISHES · 2 TO 5 SHELVES` <br>**Headline:** `Sized for your wall. Finished for your home.` <br>**Subline:** `Choose Dual-Tone Charcoal, Walnut Brown, or Midnight Navy in 2, 3, 4, or 5 shelf tiers.` <br>**Primary CTA:** `Configure Your Rack` (scrolls smoothly to `#configurator`) <br>**Secondary Ghost CTA:** `Request Factory Quote` (scrolls to `#quote-form`) | **Word-by-word rise into staged settle** (headline -> subline -> interactive finish/size switcher pills -> CTA row). |

### 3.6 Static-Hero Copy Block (Shown at the 5 Static-Hero Gates)
Composed over `assets/sequence/hero-poster.avif` (fallback `.webp`) with a balanced warm-charcoal editorial scrim so the rack stays bright and unobstructed:
- **Kicker:** `METAL MAGIC INDIA · DIRECT FROM MUMBAI FACTORY`
- **Headline:** `Six inches of steel. Zero hallway clutter.`
- **Subline:** `Wall-mounted, rust-proof, lockable shoe racks with cross-ventilation for Indian apartments.`
- **CTA:** `Configure Your Rack` -> `#configurator`

### 3.7 Below-Fold Sections (No Two Adjacent Sections Share a Layout Skeleton!)

Every section earns the next scroll and funnels toward ONE primary conversion goal: **Get Your Custom Factory Quote / Direct Order** (`#quote-form`).

1. **Section 1 — Tactile Mechanical Proof (The ONE Designed Interactive Moment, Dark Steel Band `#1B201F`):**
   - *Layout:* Full-width split interactive engineering bench (left: interactive mechanical canvas/diagram using `studio-3shelf-open-white.webp` + custom SVG mechanical linkage overlay; right: tactile **Press & Hold to Tilt & Test** control).
   - *Mechanics:* Press and hold the forged copper button (or drag the tilt handle) to swing the trays open from `0 deg` to `42 deg`. Progress builds while held; releasing early eases smoothly back to `0` (never snaps!). Reaching 100% triggers a subtle lock-click pulse and illuminates three staggered mechanical readouts in sequence: `9 to 15 Pairs Stored`, `152 mm Wall Projection`, `360 deg Cross-Ventilation`. Under `prefers-reduced-motion`, shows the complete illuminated state immediately with zero hold required.
2. **Section 2 — Real Indian Homes, Two Ways (Asymmetric Editorial Diptych, Warm Plaster Canvas `#F4F2ED`):**
   - *Layout:* Wide editorial 65/35 staggered gallery contrasting `lifestyle-foyer-3shelf.webp` ("The Compact Foyer · 3-Shelf · 9 Pairs") and `lifestyle-corridor-5shelf.webp` ("The Family Passage · 5-Shelf · 15 Pairs · Dual Lock") with floating millimeter wall-clearance overlays and subtle CSS Scroll-Driven parallax (`@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))`).
3. **Section 3 — Interactive 3D Spatial Configurator & Live Price Estimator (`#configurator`, Raised Studio Surface `#EAE6DE`):**
   - *Layout:* Full-bleed interactive studio split — Left 60%: **Lazy-loaded React Three Fiber / Three.js 3D Procedural Metal Magic Shoe Rack** (orbit 360°, damped controls, PBR metallic powder-coat material, toggleable "Open Drawers", "Exploded View", "Show Dimensions in mm/in", and "Airflow X-Ray" — with instant graceful fallback to high-res product frames `frame-291/293/295/297/300` if WebGL is unavailable or reduced motion is active). Right 40%: Live Laravel/MySQL-backed configuration console:
     - Select **Tier Size** (2-Shelf / 3-Shelf / 4-Shelf / 5-Shelf — updates height, pair capacity, lock count, and live INR price from MySQL `product_models`).
     - Select **Powder-Coat Finish** (Dual-Tone White & Charcoal, Walnut Brown, Midnight Navy, Matte Ivory — updates 3D model PBR color in real time from MySQL `product_finishes`).
     - Select **Wall Type Check** (Solid Brick/Concrete vs Hollow Block/Partition — shows exact anchor fastener kit included).
     - Clicking **"Lock In This Configuration & Get Factory Quote"** pre-fills the Quote Form below and scrolls smoothly to `#quote-form`!
4. **Section 4 — Built Against Cheap Imitations (Architectural Spec Matrix, Crisp Light Table `#F4F2ED`):**
   - *Layout:* Clean typographic horizontal comparison rail (Metal Magic CRCA Powder-Coated Steel vs Unbranded Thin-Sheet Metal vs Bulky Particleboard Cabinets) highlighting the exact pains Indian buyers cite in reviews: monsoon rust bubbling after 6 months, trapped damp odor, flimsy cam locks, and floor mopping clearance.
5. **Section 5 — Voices From Mumbai & Across India (Horizontal Staggered Proof Strip, Dark Steel Band `#1B201F`):**
   - *Layout:* 3-column asymmetric review strip backed by MySQL `testimonials` table + verified IndiaMART/Justdial 5.0 factory rating badge + B2B bulk/interior designer callout ("Supplying Mumbai architects, societies, and bulk housing projects from Sakinaka, Mumbai").
6. **Section 6 — Straight Answers Before You Drill (Two-Column Sticky-Title Accordion FAQ, `#F4F2ED`):**
   - *Layout:* Left sticky heading + Right native `<details>`/`<summary>` animated accordion (using modern CSS `interpolate-size: allow-keywords` / grid-row transition + `@starting-style`) populated from MySQL `faqs`, answering the real objections directly:
     - Will it rust in Mumbai humidity or rainy balconies?
     - Can my shoes breathe inside a closed metal cabinet?
     - What if I live in a rented flat or have weak plaster walls?
     - Do men's UK 11 sneakers or heels fit inside a 6-inch depth?
     - How does the central cam lock work on 3-shelf vs 5-shelf models?
     - Do you ship outside Mumbai and handle bulk/dealer orders?
7. **Section 7 — Single Conversion Funnel: Direct Factory Quote & Order Form (`#quote-form`, Raised Architectural Card `#EAE6DE`):**
   - *Layout:* Clean two-column conversion studio — Left: live summary of the visitor's configured rack (model, finish swatch, dimensions, estimated factory price, included mounting kit, Sakinaka Mumbai factory dispatch info). Right: real Laravel-validated form posting via Inertia/Fetch to `POST /quotes`:
     - Pre-selected Model + Finish + Quantity + Buyer Type (`Homeowner` / `Interior Designer` / `Bulk Dealer`)
     - Name, Phone / WhatsApp number (Indian 10-digit validation), Email (optional), City & Pincode, Wall Type (`Concrete / Brick`, `Drywall / Partition`, `Not sure`)
     - Submit button: `Get My Direct Factory Quote`
     - Honest, instant database-backed success state showing the generated Quote Reference ID (`MM-2026-XXXX`), estimated pricing summary, confirmation that the Sakinaka factory team received it, PLUS a secondary one-click **"Send Quote #MM-XXXX on WhatsApp"** deep link pre-filled with their exact rack config!
8. **Footer (`#1B201F`):**
   - Metal Magic (India) emblem (`mm-emblem-192.webp`), Sakinaka, Mumbai factory address, quick links to sections, Dealer/Bulk inquiry anchor, and clean copyright.

---

## 4. SCRUB PIPELINE & MOTION ENGINEERING STANDARD (NON-NEGOTIABLE)

Follow EVERY single rule below without cutting corners:

1. **Poster-First LCP & Progressive Bitmap Preloader:**
   - Render `assets/sequence/hero-poster.avif` (with `assets/sequence/hero-poster.webp` fallback) inside a `<picture>` element with `fetchpriority="high"` and explicit `width="1440" height="810"` (NEVER `loading="lazy"` on the LCP poster!).
   - Display a minimal SVG progress ring (`r="20"`, circumference `126`, driven by `--ld`) only while critical keyframes stream.
   - **Two-Stage Preload:** First fetch frames `1..24` + every 12th frame across the sequence (so scrubbing responds immediately within ~400ms with nearest-loaded-frame fallback!), then stream the remaining frames via `fetch()` + `createImageBitmap()` with a concurrency pool of 6 workers.
   - **20-Second Stall Watchdog:** Arm an `AbortController` watchdog that resets on every decoded frame; if stalled for 20s, cleanly transition to the designed static-hero state with an honest scroll chevron — never a frozen ring.
   - **Cap Canvas DPR:** `const dpr = Math.min(window.devicePixelRatio || 1, 2);` to prevent 3x/4x mobile retina memory spikes.
   - **Complete Without Sequence:** If sequence frames fail to load (e.g., blocked URL test), the page stays 100% legible, usable, and complete over the poster + still showcase assets.
2. **Resting Frame-Rate-Independent rAF Loop:**
   - Synchronize Lenis with `gsap.ticker` (`gsap.ticker.lagSmoothing(0)`).
   - Smooth target scroll progress into rendered frame progress using:
     ```ts
     const dt = Math.min(100, now - (lastTick || now));
     shown += (target - shown) * (1 - Math.pow(1 - 0.16, dt / 16.667));
     ```
   - When `Math.abs(target - shown) < 0.0004`, snap `shown = target` and **stop rendering** until the next scroll event.
   - Use `IntersectionObserver` to suspend hero canvas drawing completely while scrolled past the hero.
   - Pause ALL CSS ambient loops on hidden tabs via `visibilitychange` toggling `body.paused`:
     ```css
     body.paused *, body.paused *::before, body.paused *::after {
       animation-play-state: paused !important;
     }
     ```
3. **Delta-Gated DOM Writes & Compositor-Only Motion:**
   - Write `--k` to caption bands ONLY when `Math.abs(newK - prevK) > 0.008` (or reaching exact `0` / `1`).
   - Throttle HUD frame/millimeter readouts to ~10Hz (100ms) and only write when the string changes.
   - Promote the hero `<canvas>` with `will-change: transform; transform: translateZ(0);` and set `aria-hidden="true" tabindex="-1"` so keyboard/screen-reader focus goes strictly to semantic headings and controls.
   - Animate ONLY `transform` and `opacity` (never `top`, `left`, `width`, `height`, or animated `filter: blur()`). For blur-to-sharp text, stack a static blurred duplicate and crossfade opacity only!
4. **Caption Band Pacing & The Flick Test:**
   - Size the pinned hero at **`1000vh`** on desktop so every one of the 7 bands owns an **80 to 130vh fully-visible plateau** with ~20vh smoothstep edge ramps (`f = Math.min(0.02, (b - a) / 3)`).
   - Band 1 skips ease-in and uses `k = Math.max(scrollK, loadK)` so it opens settled immediately on load. Band 7 skips ease-out so it stays settled as the below-fold page rises.
   - Split headline spans once at mount with a **seeded PRNG** (`seed = bandIndex * 1337 + 42`), pairing an `.sr-only` full sentence for screen readers with an `aria-hidden="true"` `.w` / `.c` visual copy.
   - Give every masked text reveal em-based breathing room (`padding-bottom: 0.18em; margin-bottom: -0.18em`) so `g`, `y`, and `p` descenders are never clipped.
5. **Four-Layer Adaptive Legibility System:**
   - Every text band over warm foyer or dark steel macro frames gets: (1) subtle global base scrim, (2) per-band radial scrim on `::before` riding `--k` (`opacity: calc(0.25 + 0.75 * var(--k, 1))`) with peak alpha tuned `0.62..0.72` against the WORST frame, (3) 3-layer `--tshadow` (disabled on `.btn`), and (4) frosted `.chip` backing for small HUD readouts.
   - Over bright white studio frames (including Beat 6 airflow streams), use deep steel ink (`#181C1B`) backed by a gentle soft-white radial halo (`rgba(248, 247, 244, 0.85)`) so contrast stays effortlessly above 7:1 without muddying the studio white.
6. **Live 5-Condition Static-Hero Gate & Bidirectional Reduced Motion:**
   - Keep these exact 5 media queries identical in CSS and JS, wired to live `matchMedia().addEventListener('change', applyHeroMode)` listeners (retaining references to the `MediaQueryList` objects):
     1. `(prefers-reduced-motion: reduce)`
     2. `(orientation: landscape) and (pointer: coarse) and (max-height: 560px)`
     3. `(max-width: 720px)` *(activates the Mobile Split-Stage mode, OR Static Hero when `Save-Data` / reduced motion is active)*
     4. `(orientation: portrait) and (max-width: 1024px)` *(Split-Stage mode)*
     5. `(orientation: portrait) and (pointer: coarse)` *(Split-Stage mode)*
   - Listen to `(prefers-reduced-motion: reduce)` change events in **BOTH directions**: flipping ON pins all self-drawing SVG lines, counters, and the press-and-hold interaction to their final states and halts JS animation drives; flipping OFF cleanly unpins them and re-arms scroll choreography!
   - Provide a visible, keyboard-accessible **Pause Ambient Motion** toggle button (WCAG 2.2.2) for any looping background drift/particles.
7. **Modern CSS & Accessibility Quality Floor:**
   - `overflow-x: hidden; overflow-x: clip;` on BOTH `html` and `body`.
   - Use native CSS Scroll-Driven Animations wrapped strictly inside `@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))` for decorative below-fold parallax/progress bars (never install `scroll-timeline-polyfill`).
   - Size readable text widths in `ch` on the text element itself (`p`, `h1`, `h2`), NEVER on parent wrapper containers.
   - Prefix staggered entrance start/end rules with the parent class (`.section .part`, `.section.in .part`) and retire `transition-delay` after entrance finishes using an equal-or-higher specificity selector so sibling hovers never lag!
   - Never overwrite `el.style.transition` in JS. Never apply dynamic inline transforms on an element holding `animation-fill-mode: forwards`.
   - Semantic landmarks (`<header>`, `<nav>`, `<main id="main" tabindex="-1">`, `<footer>`), skip link to `#main`, visible `:focus-visible` accent ring, and `min-height: 44px` touch targets under `@media (pointer: coarse)` with explicit flex alignment preserved.

---

## 5. LARAVEL + MYSQL BACKEND SPECIFICATION

Build a clean, production-grade Laravel application inside the project root:

### 5.1 MySQL Database Schema (Migrations + Seeders)
1. **`product_models`**
   - `id`, `slug` (unique), `name` (e.g., `2-Shelf Compact`, `3-Shelf Foyer`, `4-Shelf Urban`, `5-Shelf Family Tower`), `shelves_count` (tinyint), `pair_capacity` (tinyint: 6, 9, 12, 15), `height_mm`, `width_mm`, `depth_mm` (152), `steel_gauge_mm` (`0.80`), `lock_count` (1 or 2), `weight_kg`, `base_price_inr` (integer), `mrp_inr` (integer), `preview_frame_index` (integer: 295, 297, 300), `showcase_image_path` (nullable string), `is_featured` (boolean), `sort_order`, `timestamps`.
2. **`product_finishes`**
   - `id`, `slug` (unique), `name` (`Dual-Tone White & Charcoal`, `Walnut Coffee Brown`, `Midnight Navy Blue`, `Matte Architectural Ivory`), `frame_hex`, `door_hex`, `finish_spec` (`7-Tank Phosphated Oven-Baked Powder Coat`), `price_delta_inr` (integer), `preview_frame_index` (295, 291, 293, 295), `is_default` (boolean), `sort_order`, `timestamps`.
3. **`story_chapters`**
   - `id`, `chapter_number`, `slug`, `kicker`, `headline`, `subline`, `scroll_start` (decimal 4,3), `scroll_end` (decimal 4,3), `frame_start`, `frame_end`, `theme_polarity` (`dark_foyer`, `light_studio`, `dark_macro`), `entrance_type`, `is_active`, `timestamps`.
   - Seed with all 7 verbatim bands from Section 3.5 so the story is database-backed and CMS-editable!
4. **`testimonials`**
   - `id`, `customer_name`, `city` (Mumbai, Navi Mumbai, Pune, Bengaluru, Thane, Gurugram), `buyer_type` (`Homeowner`, `Interior Designer`, `Society Bulk`), `rating` (tinyint), `quote` (text, vetted against Copy Gate), `model_purchased`, `is_featured`, `timestamps`.
5. **`faqs`**
   - `id`, `question`, `answer`, `category` (`durability`, `installation`, `sizing`, `shipping`), `sort_order`, `is_active`, `timestamps`.
6. **`quote_requests`**
   - `id`, `reference_code` (unique, e.g. `MM-2026-4812`), `product_model_id` (FK), `product_finish_id` (FK), `quantity` (integer, default 1), `buyer_type` (enum: `homeowner`, `interior_designer`, `bulk_dealer`), `wall_type` (enum: `concrete_brick`, `drywall_partition`, `unsure`), `estimated_total_inr` (integer), `customer_name`, `phone`, `email` (nullable), `city`, `pincode`, `notes` (nullable text), `status` (enum: `new`, `contacted`, `quoted`, `converted`, `archived`), `utm_source` (nullable), `ip_hash` (nullable), `timestamps`.

### 5.2 Routes, Controllers & Security
- `GET /` -> `HomeController@index` — Inertia page returning seeded `models`, `finishes`, `chapters`, `testimonials`, `faqs`, `sequenceManifest` (frame count, breakpoint byte sizes, paths), and factory contact metadata.
- `POST /quotes` -> `QuoteRequestController@store` — Laravel `StoreQuoteRequest` validation (Indian phone regex, valid model/finish IDs, honeypot field `website_url` must be empty, `throttle:10,1` rate limiter), computes exact server-side `estimated_total_inr` (never trust client price!), persists to MySQL, dispatches queued confirmation/admin notification mail (log driver safe locally), and returns JSON/Inertia response with `reference_code` and pre-formatted WhatsApp inquiry URL.
- `GET /api/catalog` -> JSON endpoint for dynamic pricing/availability lookup.
- `GET /admin/quotes` (+ `PATCH /admin/quotes/{quote}/status` & `GET /admin/quotes/export.csv`) -> Protected lightweight Laravel Admin Dashboard (authenticated via Laravel session auth with a seeded admin user in `.env.example` / `DatabaseSeeder`) allowing Metal Magic staff to view incoming quote leads, update status, edit product prices/finishes, and export leads as CSV.

---

## 6. MANDATORY ADVERSARIAL SELF-TEST & QUALITY GATES (RUN BEFORE DECLARING DONE)

Do NOT present the finished build until EVERY check below is executed and verified in a real headless browser (Playwright or Chrome DevTools Protocol):

1. **Copy Gate (Automated Grep):**
   - Run `grep` across all frontend components, views, and database seeders for em dashes (`—`) and banned AI stock words (`leverage`, `seamless`, `empower`, `unlock`, `robust`, `actionable`, `data-driven`, `solutions`, `testament`, `landscape`, `delve`, `elevate`). Every hit in viewer-facing copy must be rewritten until zero hits remain.
2. **Visual & Responsive Screenshots:**
   - Capture screenshots at `1440x900`, `1280x800`, `375x812`, and `375x667` across hero top, exploded CAD view (F162), dark macro lock (F215), airflow streams (F278), variant settle (F300), 3D configurator, and quote form. Confirm zero corner watermark visible, zero overlapping text, and centered rack framing on mobile.
3. **The Flick Test:**
   - Run automated scroll flicks of `120px`, `240px`, and `360px` with `400ms` pauses from top to bottom of the 1000vh hero. Verify every band holds full opacity for 5 to 6 consecutive `120px` flicks and ZERO bands are skippable at `360px` steps.
4. **Worst-Frame Legibility Audit:**
   - Sample the composited pixels under every band's bounding box on its busiest frame (especially F001 warm foyer, F215 dark lock macro, and F278 blue/amber airflow trails). Require worst-pixel contrast `>= 3.5:1` for display headlines and `>= 4.5:1` for body text.
5. **Interactive & Backend End-to-End Verification:**
   - Verify the press-and-hold tilt interaction builds smoothly, eases back smoothly on early release, and completes sequentially at 100%.
   - Verify the 3D Three.js Configurator switches shelves (`2/3/4/5`), finishes (`Charcoal/Walnut/Navy/Ivory`), toggles open drawers/exploded view, and pre-fills `#quote-form`.
   - Submit `#quote-form` end-to-end and verify a real row is inserted in MySQL `quote_requests`, the `MM-2026-XXXX` confirmation renders, and `/admin/quotes` lists it cleanly.
6. **Resilience, Reduced Motion & Console Audit:**
   - Test with `prefers-reduced-motion: reduce` enabled on load AND toggled live mid-session in both directions (ON -> pins everything; OFF -> unpins and resumes scrub).
   - Block `/assets/sequence/*` via DevTools `Network.setBlockedURLs` and verify the site remains 100% complete over `hero-poster` + showcase stills.
   - Verify ZERO browser console errors, ZERO unhandled Laravel exceptions, ZERO horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`), and zero clipped `g`/`y`/`p` descenders.
7. **Performance Receipts:**
   - Run `npm run build`, verify clean production bundle, measure initial HTML + JS + LCP poster payload (excluding lazy sequence/3D chunk), confirm Three.js chunk is NOT fetched on initial page load above the fold, and report exact measured numbers.

---

## 7. EXECUTION ORDER

Execute in this exact sequence:
1. **Scaffold & Sync:** Initialize Laravel + MySQL + Inertia + React + TypeScript + Tailwind v4 + Vite; sync `/var/www/html/metal_magic_india/assets/` into `public/assets/`.
2. **Database & Backend:** Create and run all 6 MySQL migrations, Eloquent models, seeders (with verbatim copy), `HomeController`, `QuoteRequestController`, and `/admin/quotes` dashboard.
3. **3D Scrollytelling Engine:** Build `LenisProvider`, `CanvasSequenceHero` (piecewise non-linear frame curve, 1.05x corner overscan, dynamic polarity `--theme-dark`, 2-stage `ImageBitmap` loader + SVG ring + 20s watchdog, split-stage mobile `focalX` renderer, live 5-condition static-hero gate), `SplitTextBand` choreography, and the signature `>X<` Millimeter Depth Rail.
4. **Below-Fold Storytelling & 3D Configurator:** Build the 7 distinct below-fold sections including the Press-and-Hold Tilt Moment and the lazy-loaded Three.js / React Three Fiber Procedural 3D Shoe Rack Configurator with WebGL fallback.
5. **Adversarial Self-Test & Polish:** Run every automated check in Section 6 (copy grep gate, flick test, contrast audit, reduced-motion live toggle, blocked-asset test, E2E MySQL quote submission, multi-viewport screenshots), fix anything caught, and present measured proof.
