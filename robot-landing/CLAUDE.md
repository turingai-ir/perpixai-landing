# Perpix landing page

Conversion-first, RTL (Persian) landing page for perpixai.ir. A 3D character, **Pixo**
(a human whose head fuses a Turing machine and a Tesla coil), talks to the visitor and routes them:
returning member → login, newcomer → inline phone sign-up, or a "magic show" demo → sign-up.

## Commands
- `pnpm dev` (Next.js, :5176) / `pnpm build` (typecheck + static export to `out/`)
- `pnpm check` = typecheck + ESLint (`eslint-config-next`, flat config) + Prettier check. `pnpm lint:fix` / `pnpm format` fix them.
  Prettier: no semicolons, single quotes, 140 columns, Tailwind class sorting. Keep `pnpm check` clean before committing.
  Rules are relaxed only where justified in `eslint.config.mjs` (`<img>` under static export; three.js objects are mutable).
- Next.js App Router with `output: 'export'`: the page is pre-rendered to HTML at build time (SEO) and hydrated on the
  client, then nginx serves `out/`. `src/app/layout.tsx` holds the metadata, JSON-LD and `<html lang=fa dir=rtl>`;
  `robots.ts` / `sitemap.ts` generate those files. Env vars are `NEXT_PUBLIC_*` (inlined at build, so Docker build args).
- Anything that touches `window`/`document`/`localStorage` must run in an effect or behind a `typeof window` guard,
  because components are also rendered on the server at build time.
- `node scripts/build-graph.mjs` (`pnpm graph`) = knowledge graph of the project in `graphify-out/` (git-ignored; needs the `graphify` CLI).
  Query it with `graphify query|path|explain|affected`. A renamed symbol that the hand-written layer uses fails the build: update the script.

## Structure
- `src/config.ts` + `src/lib/auth.ts`: shared auth URL and how the phone is handed over (param + format, env-overridable).
  Agreed with the app team: `?phone=09xxxxxxxxx` (local format). Test with `?authDebug=1&phoneParam=…&phoneFormat=…` (see `docs/AUTH-TEST.md`)
- `src/i18n/`: i18next (+ react-i18next). **All copy lives in `src/i18n/locales/<lang>/*.json`** (namespaces: `ui`, `home`,
  `dialogue`, `demos`, `season`, `seo`, `terms`, `privacy`, `contact`); keys are type-checked (`i18next.d.ts`). Bundled resources + synchronous init, so the
  static export and the browser render the same text. Components use `useTranslation(ns)`; non-React code uses
  `i18n.t` / `i18n.getFixedT(locale, ns)`. Numbers go through `i18n/format.ts` (`formatNumber`, `localizeDigits`).
  Only `fa` exists today. To add a language: copy `locales/fa` → `locales/<code>`, register it in `resources.ts` and
  `config.ts` (`locales`, `localeMeta`), record Pixo's lines into `public/audio/<code>/<id>.mp3`. Routing per locale
  (`/en/…`) is not set up yet: the layout still renders `defaultLocale`.
- `src/content/`: language-neutral data only. `dialogue.ts` = Pixo's line ids + acting directions (id = audio file name;
  text is `dialogue.json` → `lines.<id>`), `demos.ts` (ids; chip/prompt in `demos.json`), `sections.ts` (tool icons;
  copy in `home.json`; plans/models are live data, see below)
- `src/flow/useConversation.ts`: the funnel state machine. Every branch calls `begin()` so stale awaits are ignored
- `src/audio/voice.ts`: plays `public/audio/fa/<id>.mp3`, exposes loudness; simulates speech if a file is missing
- `src/stage/`: the 3D scene on react-three-fiber (`StageCanvas.tsx`, loaded as a separate chunk; `ui/PixoStage.tsx` lazy-loads it; `StageBoundary` falls back to
  the still image if WebGL fails; `world.ts` builds/disposes Pixo and the lights). R3F owns the canvas, resize and frame loop; three's own `EffectComposer` + UnrealBloom render
  (priority-1 `useFrame`). `controls.ts` is the plain object the conversation uses (`setMood/setPowered/setLayout/setComputing`).
  The character builders stay vanilla three: `character/head.ts` (Turing tape, reels, blinking eye,
  brass Tesla moustache, mood glyphs ؟/spiral/heart via `setMood`, springy valves), `character/tesla.ts` (coil + voice-driven
  arcs), `character/outfit.ts` (usher's velvet jacket, epaulettes, neon bow tie, badge; Yalda scarf + pomegranate brooch),
  `character/body.ts`, `character/cables.ts`
- `src/content/season.ts` (copy in `season.json`): seasonal dressing (`season = seasons.yalda`); drives the scarf, the gate/marquee copy,
  the rising pomegranate seeds (`ui/YaldaSeeds`) and which demo comes first. Set to `seasons.none` when the campaign ends (the dormant seasonal copy is neutral)
- `src/ui/`: Preloader (leader + gate), FilmFx (grain/vignette), Hero (canvas + conversation, letterbox intro, static `pixo.webp` fallback), Subtitle, Choice, PhoneForm,
  DemoScreen, Header, StickyCta, `SplitHeading` (accessible word reveal), `LazyVideo` (plays only in view), `Icon` (Solar subset)
- `src/sections/`: Film (pinned prompt→film scrub), Reel (horizontal film strip of the demo clips), Tools, Plans
  (live prices and initial wallet charge from the API, content plans plus the separate monthly subtitle plans (`?kind=caption`), same content as the app's plan cards; chrome copy in `home.json`), Models (the cast: every model with what it makes and its starting price; filter + show-all), Faq, Finale, Footer. Page choreography lives in `App.tsx`
- `/contact/` (`sections/Contact.tsx`, `contact.json`: address, phone, Telegram support) and `/terms/` + `/privacy/`: standalone pages sharing `ui/PageHeader.tsx`. The legal pages, one component (`sections/LegalPage.tsx`, copy in `terms.json` / `privacy.json`, same shape). Their copy is verbatim from the legal text: do not reword it. `terms`/`privacy` are typed by hand in `i18n/resources.ts` (the inferred JSON type hits TS2589).
- `docs/ASSETS.md`: video prompts and voice-line script for the content team
- `docs/BACKEND-HANDOFF.md`: the phone-prefill request sent to the app team (`?phone=09xxxxxxxxx` on `/auth/login`)

## Art direction
"Cinema Perpix": an old Tehran picture palace re-wired with the logo's neon. Black ground (#030205), warm
projector-white type, Lalezar (`font-poster`) for poster headings, Vazirmatn for reading, neon (`.neon`) only on
things that emit light, tungsten `.bulbs` for marquee signs (max a few per page), plans as `.ticket`s.
Flow: film-leader preloader (the gate opens as soon as the first scene is ready, no fixed countdown) → "click to start" gate (unlocks sound + one projector clack; no continuous background audio) → iris → hero.

Clicking the logo restarts the show (remounts Preloader + Hero via a `run` key in `App.tsx`). Pinned sections
(Film, Reel) render inside a stable wrapper `<div>` because ScrollTrigger re-parents the pinned `<section>`.

## Performance & QA
- Measure with `?perf` (exposes `window.__stage`: `perf.frames/cpu`, `info` = renderer.info). Baseline → after
  (Oct 2026, prod build): video bytes before entering 3.5 MB → 0, offscreen CSS animations 29 → 0–1,
  geometries 105 → 67, JS per 3D frame 2.7 → 1.4 ms, loader LCP 9.9 s → 1.0 s, no growth over 3 restarts.
- Keep it that way: videos via `LazyVideo` only (sources attach near the viewport, play at ≥34% visible);
  decorative loops inside sections that use `useOffscreenPause`; animate only transform/opacity (no blend
  modes or animated filters on large layers); merge static meshes with `stage/merge.ts`; no allocation in the
  render loop (Tesla bolts are a pre-built pool); shaders compile via `compileAsync` before the first frame;
  `govern()` in `StageCanvas` steps DPR/bloom down on slow devices; bloom renders at half resolution.

## Plans & models (live data)
Prices, credits, durations, plan descriptions and the models come from the Perpix API, not from the repo
(`lib/landing/`). Do not hard-code them: copy that mentions the plan length or the model count takes it from the data
(`{{adj}}` / `{{noun}}` from `durationLabels()`, `{{models}}`).
- **Dev & build:** `pnpm dev` and `pnpm build` first run `scripts/snapshot-landing.mjs`, which refreshes
  `src/data/landing-snapshot.json` from the API (`LANDING_API_URL`, default https://api.perpixai.ir, 10 s). The pages only read that
  file (`getLandingData()` in `lib/landing/server.ts`: page, layout JSON-LD/metadata, `manifest`, `llms.txt`). If the API is unreachable
  or answers with something `parseLanding()` cannot read, the existing snapshot is kept with a warning (offline dev and a Docker build
  without egress keep working); `LANDING_DATA_STRICT=1` or `--strict` makes that an error instead (use it for release builds). The file
  is rewritten only when plans/models changed, and is excluded from Prettier. `pnpm snapshot:landing` refreshes it by hand (strict).
  A running `pnpm dev` reads the snapshot once: restart it to pick up a refresh. Commit the snapshot when it changes.
- **Run:** `LandingProvider` (`lib/landing/client.tsx`) shows the baked data at once (no loading state, crawlers see real prices)
  and refreshes it after hydration from `NEXT_PUBLIC_LANDING_API_URL` (default `/api/landing`; `off` disables). Any failure keeps
  the baked data. `parseLanding()` validates, and returns null for a malformed/empty answer so bad data never replaces good data.
- **Why a proxy:** the API's CORS allows only `https://app.perpixai.ir` (verified: `perpixai.ir` gets no `Allow-Origin`, preflight
  400), so the browser cannot call it. nginx serves `/api/landing/plans|models` (`nginx.conf` + `landing-proxy.conf`): cached 5 min,
  stale on API errors, GET only, nothing forwarded from the visitor. Local `pnpm dev` has no proxy, so it shows the baked data.
  Alternative without nginx: have the backend allow `perpixai.ir` for these two public GETs.
- **Units:** API prices are IRR (÷10 → Toman). Credits = micro-USD ÷ 1000 (plan `balance_gift_amount_usdmicro`, shown as "شارژ اولیه", model `min_cost`).
  Show only what the API states: no derived promises (an earlier "about N images or videos" estimate was removed on purpose).
- Analytics keep the legacy plan ids (`economy | creator | pro`, `free`) via `LEGACY_SLUGS`.
- **Prices in the HTML and JSON-LD are as of the last build**: rebuild/redeploy on a schedule (or when plans change) so crawlers and
  no-JS visitors do not see stale numbers.

## Theme (shadcn-style)
Colours are **semantic CSS variables** in `src/styles/theme.css` (`:root`), exposed to Tailwind with `@theme inline`. Components name a
role, never a colour: `bg-background text-foreground`, `bg-card`, `bg-muted`, `text-muted-foreground`, `text-subtle-foreground`,
`border-border`, `bg-primary text-primary-foreground` (magenta CTA), `text-accent` / `ring-ring` (cyan highlight / focus), plus the
brand palette `purple`, `blue`, `*-soft` (gradient text), light sources `amber`, `bulb`, `projector`, `neon-*`, the featured ticket
`featured-start/mid/end` and season `yalda*`. Re-theming = overriding variables under another selector (`.light { --background: …; }`).
- **Use Tailwind utilities first**: gradients and glows are `bg-radial-[…] from-primary/33 to-transparent`, `bg-linear-160 from-… via-… to-…`;
  translucency is `bg-primary/20`; z-index is `z-30 … z-80`; radius is `rounded-*` driven by one knob, `--radius`.
- Theme tokens that Tailwind has no scale for live in `theme.css`: elevation (`shadow-cta`, `-cta-lg`, `-cta-hover`, `-glow`, `-frame`,
  `-frame-accent`), type roles (`text-display`, `text-countdown`, `text-price`, `text-subtitle(-lg)`, `text-body-sm`), `--ease-cine`.
- A few named utilities exist in `globals.css` only where Tailwind cannot express them (repeating/conic gradients, masks, clip-paths,
  keyframes): `bg-brand`/`text-brand`/`border-brand`, `neon`, `neon-cyan`, `neon-yalda`, `bulbs`, `ticket`, `scanlines`, `film-noise`,
  `sprockets`, `leader-sweep`, `projector-beam`, `yalda-seed`. They are built from the same variables.
- JS: 3D brand lights read `--primary/--purple/--blue/--accent` from CSS at runtime (`stage/palette.ts`); 3D material colours are their own
  palette by role (`paint.*`). The only literal JS needs is `THEME_COLOR` (`<meta theme-color>`/manifest) in `lib/seo.ts`.
- `pnpm check:theme` (inside `pnpm check`) rejects raw hex/`rgb()`, `shadow-[…]`, `z-[…]` and the pre-shadcn names (`text-fog`, `bg-ink`,
  `text-mute` …), and verifies `THEME_COLOR` and the circuit SVG against `theme.css`. To add a colour: add the variable (+ its `--color-*`
  line in `@theme inline`), then use the utility.
- The cinema FX layers (vignette, letterbox bars, grain) and the 3D scene are deliberately dark in any theme.

## Responsive (mobile-first)
Base styles are the phone layout; wider screens add. **Portrait tablets (768–1023) are "big phones"**: two-column layouts and pinned
scenes start at `lg` (1024), not `md`; `md:` is only for spacing/type bumps. Two custom variants cover what a width cannot see
(`globals.css`):
- `wide` = `(min-width: 35rem) and (min-aspect-ratio: 9/10)`: the side-by-side hero (Pixo left, conversation right). `PixoStage` reads the
  same query (`WIDE_QUERY` in `lib/motion.ts`) and tells the 3D scene where to stand (`controls.setLayout`), so CSS and scene cannot
  disagree. Use `not-wide:` for the stacked case.
- `tall` = `(min-height: 40rem)`: needed for big type, pinned scenes and the sticky reel. Landscape phones and short windows get the
  flowing layout (`lg:tall:…`); the GSAP `matchMedia` in Film/Reel uses `(min-width: 1024px) and (min-height: 640px)`.
- Hero and Preloader are `min-h-svh` (never a fixed 640px) and may grow; the gate is height-aware (`tall:`) so "enter without sound"
  stays clickable on a 390px-tall phone. Touch targets: `pointer-coarse:min-h-11` (44px) on header/footer/sound/reel/choices.
- Notches: `viewport-fit=cover` + `env(safe-area-inset-*)` on the fixed header, sticky CTA and preloader status bar.
- `html { font-size: 100% }` (honours the user's text size). Prices sit in a container query (`@container` + `@min-[…]:`), and the
  price row wraps instead of overflowing.
- RTL gotcha: overflow to the LEFT is not scrollable, and mobile Chrome silently widens the layout viewport to fit it (so
  `innerWidth` > the device width). When auditing, compare against the emulated width, not `innerWidth`.
- **`pnpm build && pnpm audit:responsive`** (`scripts/audit-responsive.mjs`; serves `out/`, drives headless Chrome, no extra deps):
  20 viewports from 280×653 to 2560×1440 (phones portrait/landscape, tablets, desktop). Fails on horizontal overflow, a gate that is
  not clickable, text under 12px; reports touch targets under 44px (both sides). `--choices` also waits for Pixo's question and checks
  the answer buttons are on screen (a real mouse event is used: AudioContext needs a gesture); `--only=ipad,land` filters; `CHROME=…`
  picks the binary. Not part of `pnpm check` (needs a build and Chrome). Run it after any layout change.
  `body` has `overflow-x: clip`, so the audit deliberately ignores html/body when deciding whether an element is "clipped".

## Conventions
- Brand colours come from the logo (see Theme): `.bg-brand`, `.text-brand`, `.border-brand` use `--gradient-brand(-soft)`.
- Every sign-up button routes to Pixo's inline phone form (`App.signup`). Keep login one tap away. Login/sign-up redirect immediately; Pixo's line is not awaited.
- nginx security headers live once in `security-headers.conf` (included by every location). `/audio` and `/demo` revalidate (`no-cache` + ETag) because file names are not hashed.
- `compose.yaml` builds with `LANDING_DATA_STRICT=1` by default (stale prices fail the build); set it to `0` for a build without egress.
- Track funnel steps with `track()` (`lib/analytics.ts`, pushes to `dataLayer`).
- Never split Persian text below the word level. Use logical (`ps-`/`pe-`) spacing.
- GSAP in components goes through `useGSAP` (`@gsap/react`): it scopes selectors and reverts tweens/ScrollTriggers on unmount;
  use `contextSafe` for tweens started from event handlers. No hand-rolled `gsap.context` in effects.
- One smooth-scroll engine only (Lenis, driven by the GSAP ticker). Under reduced motion: no Lenis, no pins/scrubs,
  static Pixo image, everything in its final state.
- Demo clips: `public/demo/<id>.{webm,mp4,jpg}` (720p, no audio); set `ready: true` in `demos.ts`.
- Voice lines: run `scripts/prepare-voice.sh <file> <line-id>` before committing an ElevenLabs export.
- Skills for this work are in `.claude/skills` (see its README).

## Buying a plan (landing → app)

- "Buy" on a plan is a link (`ui/BuyLink.tsx`) to `<app>/auth/login?returnTo=/checkout?plan=<API name>&kind=core|caption` (`checkoutUrl` in `lib/auth.ts`). The app's sign-in keeps `returnTo` through sign-up/OTP, then `/checkout` shows the plan and sends the user to the payment gateway. The free plan keeps the Pixo sign-up flow.
- Clarity: `NEXT_PUBLIC_CLARITY_PROJECT_ID` (build arg), loaded on idle by `lib/clarity.ts`; every `track()` event is also sent to Clarity as `perpix_<event>`. The phone input is masked (`data-clarity-mask`). Use the same project id as the app to follow a visit across both.

## Ask Pixo (goal-driven conversation)

- Beyond sign-up and the demos, Pixo answers questions and recommends one plan. `lib/intent.ts` turns typed text into an intent (Persian normaliser + keyword table, weighted so "قیمت زیرنویس" is about subtitles; test: `node --no-warnings scripts/test-intent.mjs`). Typed text never leaves the browser or reaches analytics (only the intent id).
- `content/intents.ts`: each intent's line and next-step buttons (the first sells). `flow/answers.ts` fills the lines from the live plans (prices, counts, discount, free tokens) and falls back when the API lacks the data. The plan advisor (need → volume → offer) ends on that plan's buy link (`cta_buy`, `from: pixo-offer`).
- Lines built from live data are `silent: true` in `content/dialogue.ts`: no recording exists, Pixo "speaks" them with the simulated voice. Recorded lines keep their `public/audio/<lang>/<id>.mp3`; if you change a recorded line's text, re-record it.
