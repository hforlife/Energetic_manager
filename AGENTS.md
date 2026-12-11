<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md — pgi-edm-frontend

Internal EDM staff web app for the Laravel API in the sibling `../pgi-edm` repository.

## Setup and commands

```bash
npm install
npm run dev
npm run build   # production build; also the only typecheck gate
npm run lint
npm run start
```

- No test suite and no CI config. Use `npm run build` to verify TypeScript.
- `npm run lint` currently reports 3 pre-existing `react/no-unescaped-entities` errors in `features/localisation/components/AddressForm.tsx` and `RegionTable.tsx`. Do not add new lint errors; warnings are pre-existing and non-blocking.
- `.env` is gitignored. Create it with:
  ```env
  NEXT_PUBLIC_API_URL=/api
  API_BACKEND_URL=https://edm-back.doucsoft.dev
  ```
- `NEXT_PUBLIC_API_URL` must stay `/api`. `next.config.ts` rewrites `/api/*` and `/sanctum/*` to `API_BACKEND_URL` so Sanctum's httpOnly cookies remain same-origin. Never call the backend at an absolute URL from components.

## Code layout

- There is no `src/`. `@/*` maps to the repo root; code lives in `app/`, `components/`, `features/`, `lib/`, and `config/`.
- `app/(dashboard)/*` is the authenticated area (the group name is not in the URL). Public routes are `/login`, `/forgot-password`, and `/reset-password`.
- Features live in `features/<module>/` with `schemas/`, `types/`, `repositories/`, `store/`, `components/`, optional `screens/`, and `index.ts`. Keep one Zustand store per feature.
- Pages under `app/` are thin wrappers; business logic stays in `features/`. Screens/views are client components and load data through feature stores/repositories, not server components.
- Feature folders are English while routes are French: `meters`→`/compteurs`, `subscribers`→`/abonnes`, `users`→`/utilisateurs`, `consumptions`→`/consommations`, `reports`→`/rapports`, `statistics`→`/statistiques`, `complaints`→`/reclamations`, `settings`→`/settings`.
- UI components live in `components/ui/` and their filenames are lowercase (`button.tsx`, `table.tsx`, `tabs.tsx`).
- The backend uses UUID primary keys; keep IDs as strings.

## Access model

- Internal staff only. Do not build subscriber/client-facing features, public registration, or self-service portals; subscribers do not log in to this app.
- Roles and permissions come from the backend seeder (`../pgi-edm/database/seeders/RolePermissionSeeder.php`). Do not hardcode role lists; the only role name used in frontend logic is `Administrateur` (in `features/users/components/UserFormeModal.tsx`).
- Admin-only permissions: `dashboard.view` (Tableau de bord), `consumptions.view`, `statistics.view`, `audit.view`, `users.view`, and `settings.manage`.
- Every item in `config/navigation.ts` must declare a permission code that exists in that seeder, or it is invisible to everyone. The Sidebar filters via `hasPermission`; `components/layout/RequirePageAccess.tsx` serves the generic `app/not-found.tsx` 404 for direct access to unauthorized routes.
- Permission codes are easy to get wrong: it is `inspection.view` (singular), and `settings.manage` (not `settings.view`).
- `profile.manage` is granted to every role: it is the permission of the `Paramètres` nav item (`/settings`). The page itself shows three tabs — Profil and Préférences for everyone, Système only when the user has `settings.manage`.
- `/` requires `dashboard.view`, so `LoginView` redirects to the user's first permitted nav route and only honors `?next=` when the target route is permitted.

## Auth

- Sanctum SPA stateful auth: httpOnly cookie only, `withCredentials: true`. Never use localStorage/sessionStorage or a bearer token.
- `lib/api/client.ts` ensures the CSRF cookie before non-GET requests, retries once on 419, and on 401 logs out and redirects to `/login` except for `/auth/*` endpoints.
- `components/layout/RequireAuth.tsx` calls `/auth/me` on mount to restore the session and redirects to `/login?next=...` when unauthenticated.

## API layer

- Use `apiClient` from `lib/api/client.ts`; errors are normalized to `{ message, status, fieldErrors }`.
- Response envelopes live in `lib/api/api.types.ts`: `ApiSingleResponse`, `ApiCollectionResponse`, `ApiPaginatedResponse`, `ListQueryParams`.
- API prefixes are not uniform. Only localisation, users/roles/permissions, complaints, and incidents (including their sub-resources) lack `/v1`; most other resources use `/v1/...`. Cross-feature helper repositories can differ too (e.g. the complaints subscriber lookup uses `/subscribers`). Always read the target repository's `BASE_URL`.
- Repositories often map a raw `*ApiItem` to a frontend `*WithLabels` type with a local `mapItem()` helper; follow the surrounding pattern.
- The statistics feature aggregates other repositories' `listAll()` results client-side; there is no `/statistics` endpoint.

## PDF reports

- Missions, meters, reports, installations, subscribers, complaints, incidents, and inspections build their PDF in the browser with `jsPDF` (`features/*/pdf/`), then download it with `downloadBlob` from `lib/utils/download.ts`.
- After the download, the same blob is archived automatically in Documents through `archiveGeneratedDocument` → `POST /api/v1/documents` (multipart) with `document_type=RAPPORT`, the source entity type/id, and the current user as author. The backend stores the file under `storage/app/public/documents/{entity_type}/{entity_id}`.
- Archiving is non-blocking: `archiveGeneratedDocument` catches upload failures so the PDF download always succeeds. The Documents page refetches its list on mount to show new archives.
- The report action pattern is: table button (`FiFileText`, guarded by `generatingId`) → store `generate*Report(id)` → build PDF → `downloadBlob` → `archiveGeneratedDocument`. Use `features/missions` as the reference.

## Design system

- Reuse the classes in `app/globals.css`: `card-base`, `glass-card`, `glass-modal`, `btn-primary`/`btn-outline`, `input-base`, `badge-*`, and `status-*`. Do not invent colors.
- EDM brand tokens: primary blue `#0054A6`, sidebar navy `#003B73`, success green `#009639`. Dark mode uses `.dark` / `[data-theme="dark"]`.
- CSS variables must remain space-separated `hsl()`; chart hooks read them via `useSyncExternalStore`, `getComputedStyle`, and `applyAlpha`. Do not switch them to hex.
- Do not add Radix UI. `radix-ui` is in `package.json` but unused; interactive components are homemade with React + Tailwind + react-icons.
- Tailwind is v4: the theme is in `app/globals.css` via `@theme inline`, and there is no `tailwind.config`.
- Chart.js is used only in `consumptions`, Recharts only in `statistics`. Chart components are client-only; render them inside `.glass-card` and read colors from CSS variables.

## Settings and preferences

- `features/settings/` owns the `/settings` page: `types/`, `schemas/`, `repositories/`, `store/settings.store.ts`, `components/{ProfileTab,PreferencesTab,SystemSettingsTab,ConfirmResetDialog,SettingsView}.tsx`.
- Backend endpoints: `GET|PUT /v1/settings`, `POST /v1/settings/reset` (admin, `settings.manage`), `GET /v1/settings/public` (any authenticated user), `GET|PUT /v1/user-preferences`, `POST /v1/user-preferences/reset`, `GET|PUT /auth/profile`, `PUT /auth/profile/password`.
- `components/layout/RequireAuth.tsx` loads the user's preferences and the public settings right after `/auth/me` resolves, so the theme/density/app name are correct on the first paint.
- Every preference has a real effect, do not add decorative ones:
  - `theme` → `components/theme-provider.tsx` (`setTheme` persists, `previewTheme` only applies locally for unsaved edits).
  - `density` → `data-density` attribute on `<html>` + `--density-*` CSS variables in `app/globals.css`.
  - `date_format` → `lib/utils/format.ts` (`formatDate`/`formatDateTime`); a `null` preference means "follow the system default" (`general.date_format`).
  - `notifications_in_app|email|sms|push` → enforced server-side in `NotificationService::create()`.
- System settings are defined in `../pgi-edm/app/Services/Settings/SettingsCatalog.php` and seeded by `SettingsSeeder`; `SettingService` saves through model instances (Eloquent's `Builder::update()` skips casts).
- `components/layout/Topbar/Topbar.tsx` and `components/layout/app-logo.tsx` read `general.app_name` / `organization.*` from the public settings; the Topbar help button opens `components/layout/ContactModal.tsx`.

## Routing and repo gotchas

- `config/navigation.ts` is the single source of truth for routes. `components/layout/Sidebar/sidebar.config.ts` is dead code with stale routes; its unused-import warnings are expected.
- `Paramètres` (`/settings`) is implemented in `features/settings/`; it is not a 404 anymore.
- Localisation owns the region → city → commune → neighborhood reference data and the shared `AddressCascadePicker`. Subscriber, incident, mission, installation, and complaint forms use the picker to create or reuse address rows; subscriber records link via `address_id` rather than duplicating address fields.
- `docs/administration-edm.md` is the French end-user guide. `README.md` is generic Next.js boilerplate and `session-ses_f563.md` is a raw OpenCode transcript; neither is project documentation.
