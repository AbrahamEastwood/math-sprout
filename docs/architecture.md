# Math Sprout Architecture

## Purpose and status

This document describes the architecture currently implemented in the repository. It is intended to help maintainers and coding agents understand the existing boundaries and constraints before changing the app. It is not a roadmap or a specification for features that do not exist yet.

The app is a small, client-side maths practice experience for children. It runs in the browser, has no application server or backend, and is published as a static site. The architecture favors browser-native APIs and small JavaScript modules over a framework.

## System overview

```mermaid
flowchart TD
    HTML[index.html: page structure and accessible controls]
    CSS[src/style.css: layout, themes, responsive styling]
    MAIN[src/main.js: UI orchestration and session state]
    OPS[src/exercises/operations.js: question generation and arithmetic]
    FRACTIONS[src/exercises/fraction-sets.js: object-set fraction exercises]
    SESSION[src/practice/session.js: result and score rules]
    LEADERBOARD[src/practice/leaderboard.js: ranking and eligibility]
    MENU[src/ui/exercise-menu.js: exercise groups and selected exercise ordering]
    RESULTS[src/ui/results.js: result filtering, summaries, rendering]
    STORAGE[src/storage.js: localStorage helpers]
    I18N[src/translations.js: English, Belgian Dutch, Netherlands Dutch, German, and French strings]
    BROWSER[Browser APIs: DOM, dialogs, timers, performance clock]
    LOCAL[Browser localStorage]
    PWA[Web app manifest and service worker]
    CACHE[Browser Cache Storage: app assets]
    PAGES[GitHub Pages static deployment]

    HTML --> MAIN
    HTML --> CSS
    HTML --> PWA
    MAIN --> OPS
    MAIN --> FRACTIONS
    MAIN --> SESSION
    MAIN --> LEADERBOARD
    MAIN --> MENU
    MAIN --> RESULTS
    MAIN --> STORAGE
    MAIN --> I18N
    MAIN --> BROWSER
    STORAGE --> LOCAL
    PWA --> CACHE
    HTML -. theme bootstrap .-> LOCAL
    PAGES --> HTML
```

## Runtime and data flow

1. `index.html` supplies the semantic page structure and controls, loads `src/style.css`, and starts `src/main.js` as an ES module. The Vite PWA plugin adds the web app manifest and registers a service worker that precaches the built app assets.
2. Before the page is styled, a small inline script reads and validates the saved theme from `localStorage`, then sets theme data attributes on the document. This avoids initially rendering with the wrong theme when a valid preference exists.
3. `main.js` reads the saved language, username, and exercise selection (including practice mode and target), applies translations, configures event handlers, and coordinates DOM updates. It owns the active practice session and its transient state.
4. When a session starts, its practice mode and target are validated alongside the selected operations. Operation settings are passed to `src/exercises/operations.js`, which generates operands and calculates the answer. Shape-to-fraction exercises render the generated proper fraction as equal clickable parts; the transient selection is held in `src/main.js` and checked against both the numerator and denominator. Colored-shape-to-fraction exercises show an equal-part SVG with shaded parts and ask the learner to enter the numerator and denominator separately; equivalent fractions are not accepted. Object-set fraction exercises use `src/exercises/fraction-sets.js` to generate an equal-row object set with a coloring target or a pre-colored set to identify; equivalent fraction answers are accepted. Random generation defaults to `Math.random`; helpers accept an injected random function to make their behavior testable.
5. Answers and skips are recorded in in-memory session state with their exercise type and duration. Exercise-count sessions stop when the target number of exercises is recorded; time-limit sessions stop when their duration expires and discard an unanswered exercise. Free-form and early-stopped sessions end manually. The elapsed time uses the browser's monotonic `performance.now()` clock. Ending a session opens a results dialog; `src/ui/results.js` filters and renders the results and computes summary times. Completed timed and exercise-count sessions with at least one recorded exercise contribute one device-local leaderboard entry for each exercise type completed in the session. Each entry uses only that type's results and summed exercise durations. `src/practice/leaderboard.js` validates session eligibility and ranks entries; `src/storage.js` persists the top 20 per mode.
6. Usernames, language, theme preferences, the exercise selection (including practice mode and target), and timed and exercise-count leaderboards are stored locally in the browser. Each leaderboard entry records its exercise type; older entries without that field remain readable and display an unavailable-type label. The exercise selection is a single app-wide setting, independent of the username. Leaderboards are shared across learner identities on this browser and are not synchronized. No data is sent to a server by the app.

## Code boundaries

| Area | Responsibility |
| --- | --- |
| `index.html` | Accessible page markup, labels, controls, dialogs, and startup scripts. |
| `src/main.js` | DOM wiring, translations and theme application, settings, session lifecycle, and transient application state. |
| `src/exercises/operations.js` | Random-number helpers and exercise definitions, including arithmetic, shape-to-fraction, and colored-shape-to-fraction generation and validation. |
| `src/exercises/fraction-sets.js` | Pure generation and equivalent-fraction validation for object-set fraction exercises. |
| `src/exercises/types.js` | Supported exercise type identifiers used by session results, leaderboard entries, and storage validation. |
| `src/practice/session.js` | Pure helpers for score counting and converting an exercise into a result record. |
| `src/practice/leaderboard.js` | Pure helpers for eligibility, per-type entries, stable ranking, and top-20 retention. |
| `src/ui/exercise-menu.js` | Exercise group definitions and stable ordering of selected exercise types. |
| `src/ui/results.js` | Pure result-list selection and average calculation, plus DOM rendering of the results dialog. |
| `src/storage.js` | Small helpers for reading and writing local preferences and the exercise selection. |
| `src/translations.js` | English, Belgian Dutch, Netherlands Dutch, German, and French message dictionaries. |
| `src/style.css` | Visual system, responsive layout, and theme styling driven by document data attributes and CSS variables. |
| `vite.config.js` | Vite build configuration and PWA manifest/service-worker generation. |
| `*.test.js` beside source modules | Vitest tests for exercise-menu grouping, operation and object-set fraction generation, session calculations, storage helpers, translations, and results helpers. |

`main.js` is the integration point: domain helpers do not own the DOM, while the entry point selects inputs, coordinates state, and renders changes. Prefer keeping arithmetic and session rules independently testable as the app grows.

## State and persistence

- **Persistent browser state:** theme color/mode (`math-sprout.theme`), language (`math-sprout.language`), optional username (`math-sprout.username`), the app-wide exercise selection, practice mode, and target (`math-sprout.exercise-selection`), and two shared local leaderboards (`math-sprout.leaderboards`) whose entries include exercise type.
- **Transient state:** active-session clock, current question, shape-part selections, fraction answers, scores, timings, open dialogs, and feedback live in memory and are lost on reload. Completed session results remain transient except for qualifying leaderboard entries.
- **Offline app shell:** the generated service worker caches built static assets in browser Cache Storage. App data remains in localStorage; the service worker does not add remote persistence or synchronize data.
- **No account or synchronization:** preferences are scoped to the current browser's origin and are not shared across devices.
- **Storage failures:** theme, language, username, and leaderboard changes show status feedback when storage is unavailable. Exercise settings remain usable for the current visit and fall back to the page defaults on load when saved data is unavailable or invalid. Leaderboards remain available in memory for the current visit if browser storage cannot be used.

## Build, test, and deployment

- `npm test` runs the Vitest suite.
- `npm run dev` starts the Vite development server.
- `npm run build` creates the static production site in `dist`.
- `npm run preview` serves the production build locally.
- `.github/workflows/build.yml` runs tests and a production build on pull requests and pushes to `master`.
- `.github/workflows/deploy.yml` builds and tests the app, then deploys the static build to GitHub Pages on pushes to `master` or manual dispatch.
- `vite.config.js` uses a relative base path so the built site, manifest start URL, and service worker work from a GitHub Pages project path.

Because the page uses JavaScript ES modules, use the Vite development server for reliable local development rather than relying on a browser's `file://` behavior.

## Current architectural constraints

- There is no backend, API, database, authentication, or remote persistence.
- The app is a single-page experience with a single main orchestration module; it is not currently divided into a component framework or a formal state-management layer.
- The username, language, theme, and exercise selection are persisted locally. Exercise settings are not keyed by username. Changes to progress tracking, accounts, or cross-device synchronization would require an explicit data and privacy design rather than extending the current preference storage implicitly.
- Arithmetic operation definitions and their settings are implemented in the page and operation module. The menu groups addition/subtraction, multiplication/division, and fraction exercises. The selected exercise types are ordered by those groups before session generation; each type remains independently selectable.
- The app targets touch-friendly phone and tablet use and includes English, Belgian Dutch, Netherlands Dutch, German, and French UI strings. Keep labels and accessibility attributes in sync when changing controls.

## Keeping this document useful

Treat this as a reviewed description of the implementation, not as generated output. Update it when a change materially alters module boundaries, data flow, persistence, runtime dependencies, or deployment. Routine UI changes and new isolated tests do not need an architecture-document edit.

When updating it, verify statements against the code and workflows in the same change. Remove or revise obsolete descriptions instead of appending release-by-release snapshots. A periodic review can catch drift, but should result in a proposed edit for human review rather than silently rewriting this document.
