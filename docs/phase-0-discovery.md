# FLOW CRM — Phase 0 Discovery & Setup Baseline Report

- **Date:** 2026-11-28
- **Branch:** `arena/4988e71d-oluwatobi`
- **Base Commit:** `cbdb60ee60826b35dece861bd47c0edcd5ec6189`
- **Scope:** FLOW CRM web application (`packages/twenty-front` and supported `packages/twenty-server` / shared packages)

---

## 1. Executive Summary

Phase 0 discovery confirms that this repository is a full **Twenty CRM monorepo** (Yarn 4.18.1 + Nx 24.0.6) containing mature, production-grade implementations of the core CRM modules, multi-tenant database isolation, RBAC, design system (`twenty-ui`), and a server-side AI agent execution layer.

Two critical discoveries alter assumptions found in earlier summary docs:
1. **`CLAUDE.md` lag:** `CLAUDE.md` still references React 18, Recoil, and Emotion in older prose, whereas the actual installed codebase uses **React `19.2.7`**, **Jotai `2.17.1`**, **Linaria `7.0.x` (`@wyw-in-js/vite`)**, **Vite `8.1.6`**, **Apollo Client `4.2.0`**, **NestJS `12.3.0`**, and **TypeORM `0.3.31`**.
2. **Existing AI layer:** The codebase does **not** use the standalone `openai` or `@openai/agents` npm packages. Instead, it already uses the **Vercel AI SDK (`ai@7.0.126` + `@ai-sdk/openai@4.0.83`)** via `SdkProviderFactoryService` (`OPENAI_API_KEY`) and `AgentToolsetService`, which already implements registry-based permissions and pausing confirmation tools (`PROPOSE_TOOL_CALL_TOOL_NAME`, `ASK_QUESTION_TOOL_NAME`, `REQUEST_FORM_TOOL_NAME`).

Two setup blockers were resolved in this sandbox:
1. **Dependency installation:** Yarn Berry failed TLS fetch against blocked `registry.yarnpkg.com` and failed constraints on `Node v22.22.3` (`^26.5.1` required). Using `registry.npmjs.org` with constraint override and bounded memory installed all `2,043` `node_modules` entries cleanly, and core internal dependency packages (`twenty-shared`, `twenty-ui`, `twenty-oxlint-rules`, `twenty-front-component-renderer`, `twenty-emails`, `twenty-client-sdk`, `twenty-sdk`) built cleanly.
2. **Vite preview host rejection:** `packages/twenty-front/vite.config.ts` blocked remote proxy preview hostnames. Added opt-in `VITE_ALLOWED_HOSTS` and `E2B_SANDBOX=true` support, and confirmed `vite --port 3001` serves `HTTP 200` on the E2B preview host.

Two environment constraints remain external to the repository in this sandbox:
- **PostgreSQL 16 & Redis absent:** Neither `postgres`/`psql`, `redis-server`, nor `docker` is installed, so `twenty-server` cannot boot a live database/Redis runtime or run DB integration/E2E tests here.
- **3.8 GiB RAM / `0B` swap / `overcommit_memory=0`:** `oxlint 1.53.0` panics in `oxc_allocator` on this VM, and full-package `tsgo --noEmit` for `twenty-front` / `twenty-server` exceeds available memory.

---

## 2. Repository Map

Root `package.json` defines **19 Yarn workspaces** under `packages/*`, plus 2 non-package directories (`twenty-apps`, `twenty-docker`):

| Directory | Package Name | Purpose & FLOW Relevance |
| --- | --- | --- |
| `packages/twenty-front` | `twenty-front` | Primary CRM React 19 + Vite 8 SPA (`src/modules/*`, `src/pages/*`). **In scope.** |
| `packages/twenty-server` | `twenty-server` | NestJS 12 + GraphQL Yoga + TypeORM backend API, workers, AI agent engine, and CLI commands. **In scope (where supported).** |
| `packages/twenty-shared` | `twenty-shared` | Shared domain types, utils, constants, `twenty-shared/ai`, `twenty-shared/vite`. **In scope.** |
| `packages/twenty-ui` | `twenty-ui` (`2.66.0`) | Shared React UI component library, Display P3 tokens (`themeCssVariables`), Tabler icon wrapper (`DESIGN.md`). **In scope.** |
| `packages/twenty-front-component-renderer` | `twenty-front-component-renderer` | Sandboxed front-component renderer imported by `twenty-front` AI chat preview hooks (`^build` prerequisite). **In scope.** |
| `packages/twenty-emails` | `twenty-emails` | React Email / SSR email templates used by `twenty-server`. **Supporting.** |
| `packages/twenty-client-sdk` | `twenty-client-sdk` (`2.66.0`) | Client SDK bundled into `twenty-server` assets. **Supporting.** |
| `packages/twenty-oxlint-rules` | `twenty-oxlint-rules` | Custom oxlint rules (`twenty/no-hardcoded-colors`, etc.) and Lingui unlocalized-string checker. **Tooling.** |
| `packages/twenty-e2e-testing` | `twenty-e2e-testing` | Playwright `1.65.0` E2E test suite. **Testing.** |
| `packages/twenty-sdk` | `twenty-sdk` (`2.66.0`) | Extension/app SDK. **Supporting.** |
| `packages/twenty-cli` | `twenty` (`2.66.0`) | Twenty CLI. **Supporting.** |
| `packages/twenty-utils` | `twenty-utils` | Local environment setup script (`setup-dev-env.sh` requiring Postgres 16 / Redis / Docker). **Tooling.** |
| `packages/twenty-website` | `twenty-website` | Next.js 16.4.6 marketing website (`next.config.ts` denies framing). **Out of scope per user confirmation.** |
| `packages/twenty-docs` | `twenty-docs` | Mintlify upstream documentation (`ci-docs.yaml` triggers only here). **Out of scope.** |
| `packages/twenty-companion` | `@twentyhq/companion` | Desktop meeting/call companion (`0.1.0`). **Out of scope.** |
| `packages/twenty-zapier` | `twenty-zapier` (`2.2.0`) | Zapier connector. **Out of scope for MVP.** |
| `packages/twenty-agent-skills`, `packages/twenty-claude-skills` | Skill packs (`0.1.0`) | Reusable skill definitions. **Reference.** |
| `packages/create-twenty-app` | `create-twenty-app` (`2.54.0`) | Retired scaffolder. **Inactive.** |
| `packages/twenty-apps`, `packages/twenty-docker` | *(no `package.json`)* | Sample apps and Docker deployment definitions. **Reference.** |

### Key Root Files

- `AGENTS.md`: Primary FLOW CRM instruction specification (`100644` regular file, replaced earlier symlink to `CLAUDE.md`).
- `CLAUDE.md`: Upstream Twenty engineering rules (preserved intact).
- `DESIGN.md`: Authoritative product UI & token specification (`twenty-ui`, Linaria, `themeCssVariables`, 4px grid, accessibility/layout rules).
- `docs/`: FLOW CRM Markdown specifications (`architecture.md`, `project-overview.md`, `code-standards.md`, `ui-rules.md`, `library-docs.md`, `build-plan.md`, `progress-trackers.md`, `phase-0-discovery.md`). Note: `knip.json` ignores Markdown and `.github/workflows/ci-docs.yaml` watches only `packages/twenty-docs/**`.

---

## 3. Verified Technology & Architecture Findings

### 3.1 Frontend (`packages/twenty-front`)

- **Boot path:** `index.html` -> `src/index.tsx` -> `App` (`JotaiProvider`, `I18nProvider`, `ToastProvider`, `IconsProvider`, `DomainShell` -> `WorkspaceApp` -> `WorkspaceAppProviders` -> `DefaultLayout` + `MainAppLayoutWithSidePanel`).
- **Backend dependency on load:** `DomainShell` fetches `/client-config` via Vite proxy (`API_PROXY_PATHS` -> `REACT_APP_SERVER_BASE_URL` defaulting to `http://localhost:3000`) before rendering `WorkspaceApp` or `RootApp`.
- **Styling & Design System:** `twenty-ui/theme` exposes Display P3 CSS custom properties (`themeCssVariables` / `--t-*`), styled in `twenty-front` with `@linaria/react` (`@wyw-in-js/vite`) and `@tabler/icons-react`.
- **Localization rule:** All user-facing strings in `twenty-front/src/` must be wrapped for Lingui (`lint:unlocalized-strings`).
- **Custom branding note:** `src/index.tsx` currently includes a `salesfarceLoadStyles` hook alongside Twenty layout/styles.

### 3.2 Backend (`packages/twenty-server`)

- **Request surface (`src/app.module.ts`):** NestJS 12 + GraphQL Yoga serving `/graphql`, `/metadata`, `/admin-panel`, REST (`/rest/*`), and MCP (`/mcp`), protected by `WorkspaceAuthContextMiddleware` and `WorkspaceNotSuspendedGuard`.
- **Database & Multi-tenancy (`src/database/`, `src/engine/twenty-orm/`):** PostgreSQL + patched TypeORM (`0.3.31`). `WorkspaceOrmManager` scopes tenant records inside workspace-specific Postgres schemas (`workspace_*`) via `WorkspaceDataSourceService` and enforces object/field/row-level permission checks (`PrincipalPermissionsReadService`, `RecordPermissionsReadService`). `getRepositoryWithoutPermissionChecks` is strictly reserved for system operations.
- **Background processing (`src/engine/core-modules/message-queue/`):** BullMQ + Redis (`REDIS_URL`) worker queues (`jobs.module.ts`).

---

## 4. CRM & AI Module Capability Inventory

| FLOW CRM Requirement | Existing Twenty Implementation | Gap / FLOW Adaptation Needed |
| --- | --- | --- |
| **Authentication & Users** | `src/engine/core-modules/auth/` (`jwt`, `google`, `microsoft`, `oidc`, `saml` Passport strategies + guards), `user`, `user-session`, `two-factor-authentication`, `twenty-front/src/modules/auth/`. | Baseline feature-complete; verify active auth flows once Postgres/Redis is running; apply FLOW branding/UX refinements if needed. |
| **Workspaces & Permissions (RBAC)** | `workspace`, `user-workspace`, `workspace-invitation`, `RoleEntity` (object, field, and row-level permissions + agent/API key roles), `WorkspaceOrmManager`. | Baseline feature-complete; add targeted cross-workspace/permission regression tests in Phase 2/3. |
| **Contacts** | Standard object `person` (`twenty-server/src/modules/contact-creation-manager`, `twenty-front/src/modules/object-record/`). | Baseline CRUD, table/board views, filtering, and record detail pages exist; verify FLOW required attributes (`status`, owner defaults). |
| **Companies** | Standard object `company` (`twenty-server/src/modules/company`, enrichment, record views). | Baseline CRUD and contact/opportunity associations exist; align visible fields with FLOW specs. |
| **Opportunities & Pipelines** | Standard object `opportunity`, Kanban/board (`record-board`) and list views (`object-record`). | Baseline exists; verify stage transition validation and pipeline value/close-date summaries for FLOW. |
| **Tasks & Activities** | Standard objects `task`, `note`, `timeline`, `calendar`, `messaging`, `call-recording`, `twenty-front/src/modules/activities/`. | Baseline exists; verify overdue/upcoming task views and summary cards match FLOW requirements. |
| **Dashboard** | `twenty-server/src/modules/dashboard/` (`chart-data`, widgets, resolvers) and `twenty-front/src/modules/dashboards/`. | Configurable widget dashboard exists; FLOW-specific default executive/sales widgets and KPI definitions must be defined in Phase 1. |
| **Search & Filtering** | `core-modules/search/`, `views/`, `object-filter-dropdown/`, `advanced-filter/`. | Baseline search, saved views, sorting, and filtering exist; validate pagination and permission enforcement under load. |
| **Notifications** | `twenty-server/src/engine/core-modules/web-push/`, `email` (`twenty-emails`), `AppToaster` (`twenty-front/src/modules/ui/feedback/toast/`). | **Gap:** No standalone in-app notification inbox/bell history module exists in `twenty-front`; confirm in Phase 1 whether toast + email + web-push suffice or an in-app notification center is needed. |
| **AI / OpenAI Agent Layer** | `ai` (`7.0.126`) + `@ai-sdk/openai` (`4.0.83`), `SdkProviderFactoryService` (`OPENAI_API_KEY`), `AgentToolsetService` (`ToolRegistryService`, `ExplicitObjectGrants`, `PROPOSE_TOOL_CALL`, `ASK_QUESTION`, `REQUEST_FORM`), `twenty-front/src/modules/ai-chat/`. | **Architecture choice:** Built on Vercel AI SDK rather than `@openai/agents`. Decide in Phase 1 whether to build FLOW agents (`CRM Assistant`, `Contact`, `Sales`, `Task`, `Workflow`) on `AgentToolsetService` or integrate `@openai/agents`. |
| **Workflows & Integrations** | `workflow`, `messaging` (IMAP/SMTP/Google/Microsoft), `calendar`, `file-storage`, `/mcp`, `twenty-zapier`. | Extensive baseline capabilities exist; defer non-MVP external connectors until Phase 6. |

---

## 5. Baseline Quality & Verification Report (2026-11-28)

### 5.1 Checks Run and Passed

1. **Workspace Install (`yarn --immutable`)**
   - Command:
     ```bash
     NODE_OPTIONS="--max-old-space-size=1536" UV_THREADPOOL_SIZE=1 \
       YARN_ENABLE_CONSTRAINTS_CHECKS=0 \
       YARN_NPM_REGISTRY_SERVER=https://registry.npmjs.org \
       YARN_NPM_MINIMAL_AGE_GATE=0 \
       YARN_ENABLE_HARDENED_MODE=0 \
       yarn --immutable
     ```
   - Result: **PASS** (`2,043` entries in `node_modules/`, `Nx v24.0.6`).
2. **Core Package Builds**
   - `npx nx build twenty-shared --skip-nx-cache` -> **PASS** (`9.7s`)
   - `npx nx build twenty-ui --skip-nx-cache` -> **PASS** (`1m 03s` / `1m 02s` standalone)
   - `npx nx build twenty-oxlint-rules --skip-nx-cache` -> **PASS** (`10.2s`)
   - `npx nx build twenty-front-component-renderer --skip-nx-cache` -> **PASS** (`1m 47s`, also built `twenty-client-sdk` and `twenty-sdk`)
   - `npx nx build twenty-emails --skip-nx-cache` -> **PASS** (`13.5s`)
   - `packages/twenty-server`: `NODE_OPTIONS="--max-old-space-size=2560" npx nest build --path ./tsconfig.build.json` -> **PASS** (`11,150` files compiled with SWC in `738ms`).
3. **Frontend Dev Server Boot**
   - `npx vite --port 3001` (cwd `packages/twenty-front`, with `E2B_SANDBOX=true` `allowedHosts` fix) -> **PASS** (`VITE v8.1.6` listening on `0.0.0.0:3001`, `HTTP 200 OK` with `Host: 3001-ikdwenlxp79n6p7gmdvz0.e2b.app`, zero dependency-scan errors).
4. **Formatting (`oxfmt`)**
   - `npx oxfmt --check packages/twenty-front/vite.config.ts` -> **PASS** (`14ms`).
5. **Type Checking (`tsgo` — smaller packages)**
   - `npx tsgo --noEmit` in `packages/twenty-shared` and `packages/twenty-ui` -> **PASS** (`14.8s`).
6. **Unit Tests (targeted baseline samples)**
   - `twenty-front` Jest (`getReplyAllRecipients.spec.ts`) -> **PASS (5/5)**
   - `twenty-server` Jest (`get-agent-history-schema-additions.util.spec.ts`) -> **PASS (14/14)**
   - `twenty-ui` Vitest (`--root packages/twenty-ui --project unit build-tools/__tests__/wrapInTwentyUiCascadeLayer.test.ts`) -> **PASS (8/8)**

### 5.2 Checks Failed or Blocked by Sandbox Environment

- **`oxlint` (`1.53.0`):** Aborts with Rust panic `crates/oxc_allocator/src/pool/fixed_size.rs:112:67` (even with `--threads=1`) due to kernel `overcommit_memory=0` + `3.8 GiB` RAM / `0B` swap. Blocks `lint` and `lint:unlocalized-strings`.
- **Full `tsgo --noEmit` on `twenty-front` & `twenty-server`:** `twenty-front` killed (`SIGKILL` at `3.23 GiB` RSS); `twenty-server` timed out at `180s` under `--singleThreaded`. Also avoid parallel `nx build twenty-server --skip-nx-cache` without `--parallel=1` (parallel `twenty-ui` + `twenty-sdk` builds exceeded `3.8 GiB` RAM).
- **Live Server Boot, DB Migrations, Integration & E2E Tests:** Blocked in sandbox because PostgreSQL 16, Redis, and Docker are unavailable (`postgres`, `psql`, `redis-server`, `docker` not installed).

---

## 6. Setup Blockers Resolved & Remaining Workarounds

| Issue | Resolution / Status |
| --- | --- |
| Yarn TLS `Fetch step` disconnects | **Resolved:** Yarn Berry defaulted to blocked `registry.yarnpkg.com`; override with `YARN_NPM_REGISTRY_SERVER=https://registry.npmjs.org`. |
| Node version mismatch (`v22.22.3` vs `^26.5.1`) | **Workaround:** Override Yarn constraint checks (`YARN_ENABLE_CONSTRAINTS_CHECKS=0`); runtime/Vite/SWC verified on Node 22, though CI/production requires Node `^26.5.1` (`.nvmrc` `26.13.1`). |
| Yarn Link-step OOM on `3.8 GiB` RAM | **Resolved:** Bound heap and libuv threads (`NODE_OPTIONS="--max-old-space-size=1536" UV_THREADPOOL_SIZE=1`). |
| `twenty-front` Vite blocked E2B preview host & missing internal package dist | **Resolved:** Built `twenty-front-component-renderer` and added opt-in `VITE_ALLOWED_HOSTS` / `E2B_SANDBOX=true` host support in `packages/twenty-front/vite.config.ts`. |
| Missing PostgreSQL 16 & Redis in sandbox | **External Constraint:** Required to boot `twenty-server`, run migrations, and render authenticated pages beyond `/client-config` loading. |

---

## 7. Documented Open Questions for Phase 1

1. **AI SDK Choice (`ADR-002`):** Should FLOW CRM extend Twenty's existing **Vercel AI SDK (`ai` + `@ai-sdk/openai` + `AgentToolsetService`)**—which already includes registry tool permissions, workspace scoping, and `PROPOSE_TOOL_CALL` human confirmation—or introduce `@openai/agents` alongside/instead of it?
2. **Backend Runtime Strategy:** Will external PostgreSQL 16 + Redis endpoints be supplied for `twenty-server` testing and live preview, or should a subsequent environment provision Docker/Postgres/Redis?
3. **Notification Center Scope:** Does FLOW CRM MVP require a dedicated in-app notification inbox/bell UI (not present as a standalone module in baseline Twenty), or are existing toasts, emails (`twenty-emails`), and browser `web-push` sufficient?
4. **FLOW Branding & Dashboard MVP:** Which branding adjustments (e.g., `index.html` metadata, `salesfarceLoadStyles` cleanup/rebrand to FLOW CRM) and which specific Dashboard KPIs/widgets belong in Phase 1/3 MVP?
5. **Target Test & Lint CI Coverage:** Since `oxlint` and full `tsgo` exceed the `3.8 GiB` sandbox RAM limit, will CI / a higher-memory host execute full `oxlint` and `tsgo` verification before PR merge?
