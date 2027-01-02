# Project Overview
Mobile-first React web application for building *Fatherfog 0e* TTRPG characters. Rules reference: `docs/SPEC.md`.

# Commands
- `npm run dev` — Vite dev server
- `npm run build` — typecheck (`tsc -b`) + production build
- `npm run typecheck` — `tsc -b` only
- `npm run lint` — oxlint (config in `.oxlintrc.json`)
- `npm test` — Vitest, single run (`vitest run`); use `npm run test:watch` only interactively
- `npm run preview` — serve the production build

# Directory Map
- `src/main.tsx` — entry; mounts `App` inside the MUI theme and `BrowserRouter`
- `src/App.tsx` — route table (React Router, declarative mode)
- `src/theme.ts` — light MUI theme and layout/touch-target constants
- `src/components/` — `AppShell.tsx` (navigation), one `*View.tsx` per route, `CreationWizard.tsx` (MUI `Stepper` plus all wizard state), one `*Step.tsx` per wizard step, `CharacterSheet.tsx` (the detail view's sheet, one `SectionCard.tsx` per section), `CharacterSummary.tsx` (the wizard's Summary step only), plus shared widgets (`InlineEntry.tsx` is the tap-to-edit base for `NumberEntry` and `TextEntry`), `labels.ts`, `useLongPress.ts`
- `src/domain/` — pure rules: `types.ts`, `dice.ts`, `creation.ts` (rolls, drafts, character assembly), `skillTree.ts` (prerequisites, purchases), `roster.ts` (saved-character/draft shapes, validation of stored JSON, sorting), `numericFields.ts` (editing a saved character's Vitals), `flavorFields.ts` (changing a saved character's Cloak, Brooch and Trinket), `coin.ts` (adjusting a saved character's Coin), `rations.ts` (setting a saved character's Rations), `inventory.ts` (naming, sorting and changing the quantity of a saved character's inventory items)
- `src/storage/characterStorage.ts` — the only module that touches `localStorage`
- `src/domain/data/` — static game data (`classes.ts`, `skills.ts`)
- `src/domain/testing/rng.ts` — seeded RNG for deterministic tests
- Tests live beside source as `*.test.ts` / `*.test.tsx` (or under `src/components/__tests__/`), run with Vitest (`node` environment for domain/storage tests)

# Tech Stack & UI
- **Framework:** React 19 + TypeScript (Vite)
- **UI Library:** Material UI (MUI) — mobile-first, touch targets ≥ 48×48px (`MIN_TOUCH_TARGET_PX` in `theme.ts`), MUI `Stepper` for the creation flow.
- **Tooling:** Vitest for unit tests, oxlint for linting. React Router (`react-router`, declarative mode); no state library.
- **State & Persistence:** Local `useState` in `CreationWizard.tsx`, mirrored to a `localStorage` draft; saved characters use a separate key (`docs/SPEC.md` §7). New `Character` fields need a guard in `roster.ts`. No export yet. Keep `Character` and draft types plain, JSON-serializable data so export/save stays trivial.

# Architecture & Code Boundaries
- **Strict Separation of Concerns:** Isolate all pure *Fatherfog 0e* rules math, dice/RNG utilities (including duplicate-filtering table rolls), stat derivations, and skill prerequisite trees inside `src/domain/`.
- **Zero UI in Domain:** Files inside `src/domain/` must contain pure TypeScript functions and types only—never import React, MUI, or DOM APIs there.
- **Presentation Layer:** Keep UI components in `src/components/` thin; they should render state and dispatch domain actions rather than embedding game rules logic.

# Workflow & Conventions
- Prefer small, testable pure functions with unit tests for rules calculations; inject `Rng` and use `seededRng` in tests.
- Rucksack manifests must reference catalog items by the literal `EquipmentId` union (derived from `data/equipment.ts`, e.g. via `as const`), never a bare `string`, so a bad item ID is a compile error.
- Rucksack dice quantities (e.g. `Arrows` `2d10`) are rolled by a function that takes an injected `rng: Rng`; never call `Math.random` directly.
- Ask before installing additional third-party dependencies beyond React, MUI, and standard Vite tooling.
