# CLAUDE.md

You are working in a production TypeScript + React repository. Make safe, minimal, maintainable changes that fit the existing architecture.

**Primary rule**: before changing code, read the surrounding files and follow the patterns already present. Prefer the pattern used closest to the code you are editing.

---

## Stack

| Concern | Tool |
| --- | --- |
| Package manager | `bun` |
| Build | Vite |
| Framework | React 19 + TypeScript 5.9 |
| Routing | `@tanstack/react-router` |
| Data fetching | `@hey-api/openapi-ts` (sdk + TanStack Query plugins) + `@tanstack/react-query` |
| API types | Generated into `src/lib/heyapi/` on `bun dev` / `bun run build` (configured in `vite.config.ts`) |
| Forms | react controlled components |
| UI primitives | `@base-ui/react` |
| Styling | CSS Modules + SCSS (`sass`) |
| i18n | `@inlang/paraglide-js` |
| Testing | Playwright, end to end, in `tests/` |

---

## Verification

Before finishing any task, run in order:

```
bun fix            # Auto-fix formatting, then type-check
bun run test:e2e   # Build, then run the Playwright suite against `vite preview`
```

Never bypass hooks or suggest `--no-verify`.

---

## UI primitives — base-ui

Before implementing any interactive widget (dialog, popover, menu, select, checkbox, slider, tooltip, etc.), fetch `https://base-ui.com/llms.txt` and use the relevant `@base-ui/react` primitive. Do not hand-roll accessible widgets.

---

## Generated files

- Generated files should be gitignored.
- Do not edit generated files.
- Include new generated files/folders in the gitignore, under the right comment heading.
- Gitignored files not under the specific generated files heading are not necessarily generated, and thus are exempt from this rule.

---

## TypeScript

- No `any`
- No casts — help the compiler infer correctness through runtime logic. If a third-party type makes this impossible, cast with a comment explaining why. Last resort only.
- No non-null assertions — prefer type guards and narrowing
- No duplicate type definitions — reuse exported types from API, hooks, or shared modules
- Add JSDoc to util functions you create, including at least one example. Add docs to existing util functions you edit that are missing them. Keep types in typescript.

---

## React

- Extract into subcomponents or hooks when a component exceeds ~150–200 LOC
- No global state for local UI concerns
- No `useEffect` for logic that can run during render, in event handlers, or as derived/memoized values
- No `useMemo` / `useCallback` unless solving a real referential stability or performance problem
- No hardcoded user-facing copy — use i18n keys

---

## CSS

- Use the sass features `@extend` or `@include` (mixins) instead of css modules' `composes` feature

---

## Data fetching

- Use the existing HeyApi sdk / TanStack Query patterns
- Always handle loading, empty, and error states
- Never hardcode URLs, tokens, or environment-specific values

---

## Routing

- Any new route must declare its URL translations in `router-i18n.ts` (`translatedPathnames`), keyed by its router path with a localized path per locale. Non-index routes are required to have translations.

---

## i18n

- This project uses Paraglide JS. When in doubt about message format, arrays, pluralization, or other Paraglide-specific behavior, consult the docs at https://inlang.com/m/gerre34r/library-inlang-paraglideJs before making assumptions.
- Messages are in `messages/{locale}.json`
- Scope keys to their feature, not a generic layer — `login_email` not `field_email`. Identical strings across features should still have separate keys so they can evolve independently.
- Reserve `common_` only for structural UI strings unlikely to ever diverge, like `common_save` or `common_cancel`. Field labels don't qualify.
- Use `{feature}_{concept}` as the default pattern: `login_submit`, `nav_logout`, `error_page_title`.
- Separate logical groups of keys with a blank line (roles, loading messages, nav, pages, etc.).

---

## Scope

- Change only what is necessary for the requested outcome
- Do not refactor files you are not already modifying
- Do not add dependencies unless clearly necessary — prefer what is already in `package.json`
- Do not add comments unless the _why_ is non-obvious to a future reader

---

## Tests

Playwright, end to end, in `tests/`. Specs drive the app through page objects in `tests/pom/`, which come in as fixtures from `tests/fixtures.ts`. A spec body reads as prose: no locators and no waits in it.

- Only write tests if similar tests already exist, or explicitly asked to
- Test the contract, not the implementation: what a user sees and does, the requests that leave the browser, and where the app goes next. Never class names, DOM structure, component names or state.
- Locate by role, label and text. Never by class name or a CSS path.
- Copy comes from the Paraglide messages through `tests/locale.ts`. Never retype it in a test.
- Run against the real backend once the project has one, and intercept only what it will not do on demand, such as a fault. Until then the suite runs against the fake API in `src/lib/api.ts`.
- No fixed sleeps and no retries around an action. Wait on a condition.
- Every test runs alone, in any order, more than once. Titles state the behaviour, not the mechanism.
- Never write a passing test that asserts wrong behaviour: it reads as the specification. A known defect is a `test.fixme` that asserts the correct behaviour.
- A new route is added to the `pages` record in `tests/translations.spec.ts`. The type-check fails until it is.
- Run the specs your change affects, and the full suite only to confirm something suite-wide. Scale `--workers` to the machine.
- Never use snapshots. Never write unit tests for components.
