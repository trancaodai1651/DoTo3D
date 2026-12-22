# Architecture decisions

## Monorepo boundaries & Modular MVC

- `apps/web`: React + TypeScript studio UI structured into:
  - `src/mvc/` (`models/`, `controllers/`, `views/`, `routes/`): shared unified design system, system-default theme controller, navigation state, and `ModuleBoundary` fault isolation.
  - `src/modules/`: every page is packaged as an independent lazy-loaded module (`auth`, `dashboard`, `downloads`, `makerworld`, `clicker-lab`, `clicker-generator`, `mekey-studio`, `multi-color`, `svg-layers`, `image-vectorizer`, `flex-keychain`, `flex-organizer`, `flex-lamp`, `parametric-model-maker`) registered in `src/modules/registry.ts`.
  - Feature engines under `src/clicker/*`, `src/flexLamp/*`, and `src/pages/*`.
- `services/api`: Fastify API structured into modular MVC (`src/mvc/models`, `src/mvc/controllers`, `src/mvc/routes`, testable factory `src/app.ts`) for catalog, orders, MakerWorld China proxy, email, and Supabase service-role access.
- `packages/types`: Zod contracts shared by browser, API and geometry code.
- `packages/geometry`: pure TypeScript geometry primitives with no DOM dependency.
- `apps/desktop/src-tauri`: Tauri 2 desktop shell and native export/updater boundary.

## Security notes

Fastify applies CORS, security headers, rate limiting and Zod validation. SMTP and Supabase service-role secrets are excluded from Git.
