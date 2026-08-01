# WildTrail

A bilingual (Georgian / English) hiking and outdoor adventure PWA — trail discovery, GPS
tracking, interactive maps, weather, and hiking history. Built with Angular 20 (standalone
components, Signals), Leaflet, and a custom runtime i18n system, styled in a "Liquid Glass"
glassmorphism design over a forest-green / earth-brown palette.

No backend — everything runs client-side with `localStorage` for persistence, ready to deploy
as a single static build to GitHub Pages.

## What's inside

- **Home** — dashboard with last activity, quick-access tiles, and recommended trails
- **Map** — real Leaflet map with switchable base layers (OpenStreetMap / OpenTopoMap /
  Esri World Imagery as stand-ins for "street / topo / satellite"), trail polylines, and
  water/shelter/camping markers
- **GPS Tracking** — live start/pause/finish tracking using the real Geolocation API,
  distance calculated with the haversine formula, saved to history on finish
- **Trail Library** — search, filter by difficulty/region/distance, grid or list view,
  favoriting; 7 trails inspired by real Georgian hiking regions (Kazbegi, Svaneti, Borjomi-
  Kharagauli, Tusheti, Martvili, Vashlovani, Mtirala) with an individual detail page and mini
  map preview for each
- **Weather** — 5-day mock forecast per trail (see "What's mocked" below)
- **Profile** — mock auth (login/register), stats, history, favorites
- **Settings** — theme (light/dark, respects `prefers-color-scheme`) and language switching
- **SOS** — an always-visible emergency button with a real geolocation readout and a working
  `tel:112` call link (Georgia's emergency number); location-sharing is simulated
- Full offline-capable PWA (installable, Angular Service Worker, custom app icon/manifest)

Everything above exists in both Georgian and English — 173 translation keys, checked
programmatically to have identical key sets in both languages. "WildTrail" itself is never
translated, per spec.

## What's mocked (and clearly commented as such in the code)

- **Auth** (`core/services/auth.service.ts`) — accounts live only in this browser's
  `localStorage`. The "password hashing" is a demo-only string hash, *not* secure — see the
  comment at the top of that file. A real app needs server-side auth.
- **Weather** (`core/services/weather.service.ts`) — deterministic per-trail mock data, with
  comments showing exactly where to plug in a real provider (e.g. Open-Meteo or
  OpenWeatherMap) and where the API key would go.
- **SOS sharing** (`features/sos/sos-dialog.ts`) — "Share my location" simulates a delay and
  shows a confirmation; there's no real SMS/emergency-API integration wired up (the comment in
  that file shows where one would go). The **Call 112** button is real — it opens the phone
  dialer via a `tel:` link.
- **Map layers** — "Topographic" and "Satellite" use real public tile providers (OpenTopoMap,
  Esri) rather than literal mocks, since those are free and don't need an API key.

## Tech stack

Angular 20 (standalone components + Signals) · TypeScript strict mode · Angular Material
(M3 theme, heavily re-skinned via CSS custom properties) · Leaflet + OpenStreetMap ·
Angular Service Worker (PWA) · custom `TranslationService` (no `@angular/localize`, so the
whole app ships as one build) · `localStorage` for persistence · SCSS with a CSS-variable
design-token system.

## Project structure

```
src/app/
  core/
    i18n/        TranslationService (loads assets/i18n/{en,ka}.json)
    services/    theme, auth, trail, tracking, weather, favorites, geolocation
    guards/      authGuard (protects /profile)
    models/      Trail, UserProfile, HikeTrack, WeatherForecast, LocalizedText, ...
  shared/
    components/  GlassCard, RatingStars, ThemeToggle, LanguageSwitcher, TopNav, BottomNav
    pipes/       translate (UI copy), localized (bilingual content fields)
    directives/  appTranslate (attribute-form alternative to the pipe)
  layouts/
    main-layout/ wraps top/bottom nav, router-outlet, the persistent SOS button
  features/
    home/ map/ tracking/ trails/ profile/ weather/ settings/ sos/
```

Every feature route is lazy-loaded (see `app.routes.ts`).

## Running locally

```bash
npm install
npm start        # ng serve — http://localhost:4200
```

```bash
npm run build     # production build → dist/wildtrail/browser
```

You'll see one harmless build warning: *"Module 'leaflet' used by ... is not ESM"* — Leaflet
ships as a CommonJS/UMD package, which is extremely common and just means esbuild can't
tree-shake it quite as aggressively. It doesn't affect correctness.

> **Note on fonts:** production builds have Angular's build-time "font inlining" optimization
> turned off (`angular.json` → `optimization.fonts: false`). That feature fetches Google Fonts
> CSS *during the build itself*, which fails on any network-restricted CI runner or firewalled
> machine. Fonts still load fine at runtime via the `<link>` tags in `index.html` — this only
> skips inlining them into the build output.

## Deploying to GitHub Pages

1. Create a GitHub repository and push this project to it (see `.gitignore` — `node_modules`
   and `dist` are already excluded).
2. In `package.json`, the `deploy` script is:
   ```json
   "deploy": "ng build --base-href=/REPO-NAME/ && npx angular-cli-ghpages --dir=dist/wildtrail/browser"
   ```
   Replace **`REPO-NAME`** with your actual GitHub repository name (e.g. if your repo is
   `github.com/you/wildtrail-app`, use `--base-href=/wildtrail-app/`). Don't change the
   `dist/wildtrail/browser` part — `wildtrail` there is this Angular project's fixed internal
   name, not your repo name, and `/browser` is where the modern Angular build actually puts
   the static site.
3. Run it:
   ```bash
   npm run deploy
   ```
   This builds with the correct base href and pushes the static output to a `gh-pages` branch
   via [`angular-cli-ghpages`](https://github.com/angular-schule/angular-cli-ghpages) (no
   manual git commands needed - it creates the branch for you on first run).
4. In your repository on GitHub: **Settings → Pages → Source**, choose the `gh-pages` branch
   and `/ (root)` folder, then save.
5. Your app will be live at `https://<your-username>.github.io/<REPO-NAME>/` within a minute
   or two.

Client-side routing on GitHub Pages (a static host with no server-side rewrites) is handled by
`public/404.html`: any deep link GitHub Pages can't find gets redirected to `index.html` with
the intended path encoded in a query string, which a small inline script in `index.html`
restores via `history.replaceState` before Angular's router reads the URL. It auto-detects the
repo-name path segment, so it works without editing — unless you deploy to a custom domain or
a user/org root page (base href `/`), in which case see the comment at the top of
`public/404.html`.

## Testing

This build was scaffolded with `--skip-tests` (no Karma/headless-Chrome runner is assumed to
be available everywhere this project might be opened), so there are no `.spec.ts` files yet.
The Karma/Jasmine dependencies are still in `package.json` if you'd like to add tests later —
`ng generate component --skip-tests=false ...` or just hand-write spec files following
Angular's standard `TestBed` patterns.
