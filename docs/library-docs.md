# FLOW CRM — Library & Dependency Documentation

Technical Reference Specification | Version 1.0

- **Document:** `library-docs.md`
- **Status:** Foundational Technical Reference (Baseline Inventory Verified on 2026-11-28)
- **Applies to:** Dependencies, frameworks, SDKs, internal packages, and integrations

**Purpose:** Define how FLOW CRM documents, evaluates, integrates, upgrades, and maintains third-party libraries and internal packages while preserving the existing Twenty CRM repository conventions.

---

## 1. Purpose and Source of Truth

This document establishes the rules and reference structure for documenting software dependencies used by FLOW CRM.

FLOW is based on the Twenty CRM source-code foundation. The actual repository manifests, lockfiles, workspace configuration, source imports, and official package documentation are the authoritative sources for identifying installed libraries and versions.

This document does not assert that a library is installed merely because it is listed as a possible technology. Every dependency and version must be verified against the repository before being recorded as an existing project dependency.

---

## 2. Repository Dependency Discovery

- Inspect the root package manifest and package manifests for individual workspaces or applications.
- Identify the package manager and use the existing lockfile as the installed-version reference.
- Inspect workspace configuration and package boundaries.
- Search imports and usage sites to understand how a dependency is actually used.
- Inspect build, lint, test, and code-generation configuration for tooling dependencies.
- Check for internal packages, generated clients, and vendored modules.
- Record the date and repository revision when the inventory is verified.

---

## 3. Dependency Categories

### 3.1 Runtime Dependencies

Libraries required when the application runs, including UI frameworks, server frameworks, database clients, validation tools, authentication libraries, and service SDKs.

### 3.2 Development Dependencies

Tools used to develop, build, test, lint, format, type-check, generate, or document the application.

### 3.3 Internal Packages

Packages maintained inside the FLOW/Twenty repository. Document their purpose, public interfaces, owners or maintaining teams where known, and dependency relationships.

### 3.4 External Services and SDKs

Libraries that communicate with external systems such as OpenAI, email providers, calendar services, storage services, or webhook endpoints.

---

## 4. Dependency Inventory Format

Maintain an inventory for each significant direct dependency. Use this structure:

| Field | What to record |
| --- | --- |
| Package name | Exact package identifier |
| Installed version | Version resolved by the lockfile |
| Declared range | Version range in the package manifest |
| Category | Runtime, development, internal, or integration |
| Purpose | Why FLOW uses the package |
| Usage locations | Relevant packages, modules, or source paths |
| Public interfaces | Important APIs or abstractions used |
| Configuration | Required non-secret configuration |
| Security notes | Permissions, data exposure, or security considerations |
| Upgrade notes | Compatibility and migration considerations |
| Verification | Source and date used to verify the entry |

Do not invent package versions, configuration keys, or source paths. Mark unknown fields as `To verify` until confirmed.

---

## 5. Documentation Requirements for Each Library

- Describe the problem the library solves in FLOW.
- Identify the application modules or packages that use it.
- Document the specific APIs or features used rather than copying the entire upstream manual.
- Link to official documentation and release notes where available.
- Record required configuration and environment variable names, never their secret values.
- Explain important compatibility constraints.
- Document initialization, lifecycle, and error-handling behavior where relevant.
- Record security implications and data handled by the library.
- Include a minimal project-specific usage example only when verified against the current implementation.

---

## 6. Framework and Platform Documentation

For major frameworks and platform tooling, record the version, role, repository location, key configuration files, common commands, supported extension points, and upgrade constraints.

- Frontend framework and rendering approach.
- Backend framework and request lifecycle.
- Language and type-checking configuration.
- Monorepo or workspace tooling.
- Database engine, ORM, schema, and migration tools.
- Authentication and authorization implementation.
- API and data-fetching conventions.
- Styling system and component library.
- Testing, linting, formatting, and build tools.
- Background jobs, queues, cache, and realtime infrastructure where present.

---

## 7. OpenAI and Agent Integration

Document the actual OpenAI package or SDK selected for FLOW only after verifying the implementation and supported API. Do not assume that an Agents SDK package is already installed.

### Required integration notes

- Exact package name and installed version.
- Server-side initialization and credential handling.
- Agent definitions and instruction locations.
- Tool schemas and runtime input validation.
- Authentication, authorization, and workspace scoping for every tool.
- Conversation and run lifecycle management.
- Timeouts, retries, cancellation, and error handling.
- Confirmation requirements for sensitive actions.
- Logging, audit events, rate limits, and usage controls.
- Testing strategy and supported SDK upgrade path.

Agent tools must call controlled application services. Do not expose database credentials or unrestricted data access to an agent. Treat model output and retrieved content as untrusted.

---

## 8. Database and Data Access Libraries

- Record the database driver, ORM or query builder, and migration tooling actually used.
- Document schema ownership and the approved migration workflow.
- Describe transaction conventions and connection management.
- Document tenant/workspace scoping patterns.
- Record query conventions, pagination, and indexing guidance.
- Identify generated database types or clients and how they are regenerated.
- Never make undocumented schema changes or bypass approved data-access boundaries.

---

## 9. UI, Styling, and Component Libraries

- Document the component library and internal design-system packages already present.
- Identify theme and design-token sources.
- Record icon, typography, form, table, dialog, and notification libraries.
- Explain where shared components should be imported from.
- Document accessibility conventions and supported theming behavior.
- Avoid adding duplicate libraries for functionality already provided by the repository.

---

## 10. External Integrations

For each external integration, document the provider, purpose, SDK or transport, authentication method, configuration names, data exchanged, rate limits, retry behavior, webhook verification, and failure modes.

Credentials must be stored in approved secret-management or environment configuration. Never place secret values in this document, source control, client bundles, or logs.

---

## 11. Versioning and Upgrade Policy

- Use the repository's established package manager and lockfile.
- Prefer compatible, deliberate upgrades over broad unreviewed dependency updates.
- Review official changelogs and migration guides before major upgrades.
- Check peer dependencies, framework compatibility, build tooling, and runtime requirements.
- Run relevant tests, type checks, linting, and builds after upgrades.
- Review security advisories for material dependencies.
- Avoid adding duplicate packages that solve the same problem.
- Record significant upgrades and any required code migrations.

---

## 12. Security and License Review

- Check package provenance and use trusted registries and official sources.
- Review maintenance status and security advisories.
- Review license compatibility with the product's distribution model.
- Minimize dependency permissions and exposed data.
- Avoid abandoned or unnecessary packages when a maintained alternative or existing capability is suitable.
- Do not copy third-party source code without checking its license and applicable obligations.

---

## 13. Examples and Code Snippets

Code examples must be small, accurate, and compatible with the installed version. Prefer examples taken from verified FLOW usage or official documentation for the exact version.

- Identify the package and version the example applies to.
- Do not include real credentials or personal data.
- Do not present pseudocode as tested implementation.
- Keep examples updated when the underlying library or project convention changes.

---

## 14. Library Change Workflow

- Search the repository for existing functionality before proposing a new dependency.
- Explain why the dependency is necessary and why existing packages are insufficient.
- Check license, maintenance, security, bundle or runtime impact, and compatibility.
- Add the dependency through the repository's package manager.
- Update the lockfile through the normal package-manager workflow.
- Document the dependency and its usage in this file.
- Add tests and update affected documentation.
- Run relevant verification commands and report their results.

---

## 15. AI Coding Agent Rules

- Do not assume a package is installed based on this document's examples or categories.
- Inspect manifests, lockfiles, and source imports before using a library.
- Use the version already installed unless a justified change is approved.
- Do not invent APIs, configuration keys, or package scripts.
- Prefer existing internal packages and approved abstractions.
- Do not install dependencies without a clear requirement.
- Never expose secrets or commit environment files containing credentials.
- Update this document when adding, removing, or materially changing a dependency.
- Report unverified assumptions explicitly.

---

## 16. Maintenance Checklist

- [x] Direct dependencies and versions are verified against manifests and lockfiles (Phase 0 core inventory verified 2026-11-28).
- [x] Each significant dependency has a clear purpose and usage location.
- [ ] Official documentation links are current.
- [x] Required configuration names are documented without secret values (Phase 0 baseline keys identified; full env matrix in progress).
- [ ] Security and license considerations are reviewed.
- [x] Upgrade and migration notes are recorded where necessary (Node `^26.5.1` vs `v22.22.3`, patched TypeORM / `@nestjs/graphql`).
- [x] OpenAI integration details reflect the actual SDK and implementation (`ai` + `@ai-sdk/openai`; standalone `openai` / `@openai/agents` NOT installed).
- [ ] Examples match the installed versions.
- [x] Removed dependencies are deleted from the inventory.
- [x] Documentation remains consistent with `architecture.md` and `code-standards.md`.

---

## 17. Verified Baseline Dependency Inventory (Phase 0 — 2026-11-28)

Verified on **2026-11-28** at base commit `cbdb60ee60826b35dece861bd47c0edcd5ec6189` against `package.json`, `packages/*/package.json`, `.yarnrc.yml`, `.nvmrc`, `yarn.config.cjs`, `yarn.lock`, and installed `node_modules/`.

### 17.1 Platform, Runtime & Monorepo Tooling

| Package / Tool | Installed Version | Declared Range / Constraint | Category | Purpose & Notes | Verification Source |
| --- | --- | --- | --- | --- | --- |
| Node.js | `v22.22.3` (sandbox) | `.nvmrc`: `26.13.1`; `engines.node`: `^26.5.1` | Runtime | Repo targets Node `^26.5.1` (`yarn.config.cjs` enforces it). Sandbox runs `v22.22.3`, requiring `YARN_ENABLE_CONSTRAINTS_CHECKS=0` during install. | `package.json`, `.nvmrc`, `yarn.config.cjs`, `node -v` (2026-11-28) |
| Yarn (Berry) | `4.18.1` | `packageManager`: `yarn@4.18.1` | Development | Workspace package manager (`nodeLinker: node-modules`, `enableScripts: false`, `enableHardenedMode: true`). | `package.json`, `.yarnrc.yml`, `yarn --version` (2026-11-28) |
| `nx` | `24.0.6` | `24.0.6` (`package.json`) | Development | Monorepo task runner orchestrating build, lint, test, typecheck across 19 workspaces. | `package.json`, `nx.json`, `node_modules/nx/package.json` |
| `typescript` | `5.9.3` | `^5.9.3` (workspace manifests) | Development | TypeScript compiler & language config (`tsconfig.base.json`). | `packages/*/package.json`, `node_modules/typescript/package.json` |
| `@typescript/native-preview` (`tsgo`) | `7.0.0-dev.20260116.1` | `^7.0.0-dev.20260116.1` | Development | Native Go-based TypeScript checker used by `typecheck` targets. | `packages/*/package.json`, `node_modules/@typescript/native-preview/package.json` |
| `oxlint` | `1.53.0` | `^1.51.0` (`twenty-front`, `twenty-oxlint-rules`) | Development | Fast linter + custom `twenty-oxlint-rules` plugin (`--type-aware`). Panics in this `3.8 GiB` / `overcommit_memory=0` sandbox. | `packages/twenty-front/package.json`, `node_modules/oxlint/package.json` |
| `oxfmt` | `0.72.0` | `0.72.0` (`package.json`) | Development | Code formatter (`**/*.md` excluded in `.oxfmtrc.jsonc`). | `package.json`, `.oxfmtrc.jsonc`, `node_modules/oxfmt/package.json` |
| `jest` | `29.7.0` | `29.7.0` (`twenty-front`, `twenty-server`) | Development | Unit & integration test runner for frontend and backend packages. | `packages/twenty-{front,server}/package.json`, `node_modules/jest/package.json` |
| `vitest` | `4.1.12` | `^4.1.12` (`twenty-ui`, `twenty-shared`) | Development | Unit test runner for `twenty-ui` and `twenty-shared`. | `packages/twenty-ui/package.json`, `node_modules/vitest/package.json` |
| `playwright` | `1.65.0` | `^1.65.0` (`twenty-e2e-testing`) | Development | Browser E2E suite in `packages/twenty-e2e-testing`. | `packages/twenty-e2e-testing/package.json`, `node_modules/playwright/package.json` |

### 17.2 Frontend (`packages/twenty-front` & `packages/twenty-ui`)

| Package | Installed Version | Declared Range | Category | Purpose & Usage Locations | Verification Source |
| --- | --- | --- | --- | --- | --- |
| `react` / `react-dom` | `19.2.7` | `^19.2.0` (`twenty-front`), `^19.0.0` (`twenty-ui` peer) | Runtime | React 19 UI framework (note: `CLAUDE.md` mentions React 18, which is outdated relative to actual manifests). | `packages/twenty-front/package.json`, `node_modules/react/package.json` |
| `vite` | `8.1.6` | `^8.0.0` (`twenty-front`, `twenty-ui`) | Development | Frontend bundler & dev server (`packages/twenty-front/vite.config.ts`). | `packages/twenty-front/package.json`, `node_modules/vite/package.json` |
| `jotai` | `2.17.1` | `^2.17.1` (`twenty-front`) | Runtime | Client UI/app state management (initialized via `JotaiProvider` in `App.tsx`; avoids Recoil). | `packages/twenty-front/package.json`, `src/modules/app/components/App.tsx` |
| `@apollo/client` | `4.2.0` | `^4.0.0` (`twenty-front`) | Runtime | GraphQL client for `/graphql` and `/metadata` server APIs. | `packages/twenty-front/package.json`, `node_modules/@apollo/client/package.json` |
| `@linaria/core` / `@linaria/react` | `7.0.0` / `7.0.1` | `^7.0.0` / `^7.0.1` (`twenty-front`) | Runtime | Zero-runtime CSS-in-JS styling via `@wyw-in-js/vite` + `themeCssVariables` (replaces Emotion). | `packages/twenty-front/package.json`, `vite.config.ts`, `DESIGN.md` |
| `@lingui/core` / `@lingui/react` | `5.9.5` / `5.9.5` | `^5.9.5` (`twenty-front`) | Runtime | i18n localization (`I18nProvider`, `lingui.config.ts`, enforced by `lint:unlocalized-strings`). | `packages/twenty-front/package.json`, `lingui.config.ts` |
| `react-router-dom` | `7.18.4` | `^7.18.4` (`twenty-front`) | Runtime | Client-side routing (`createWorkspaceRouteObjects.tsx`, `useCreateWorkspaceAppRouter.tsx`). | `packages/twenty-front/package.json`, `node_modules/react-router-dom/package.json` |
| `react-hook-form` | `7.52.2` | `^7.45.1` (`twenty-front`) | Runtime | Form state & validation integration. | `packages/twenty-front/package.json`, `node_modules/react-hook-form/package.json` |
| `@base-ui/react` | `1.9.0` | `^1.9.0` (`twenty-ui`) | Runtime | Accessible headless UI primitives inside `twenty-ui`. | `packages/twenty-ui/package.json`, `node_modules/@base-ui/react/package.json` |
| `@tabler/icons-react` | `3.41.1` | `^3.31.0` (`twenty-ui` / `twenty-front`) | Runtime | Canonical icon set (`twenty-ui/icon`, `icon-dictionary.md`). | `packages/twenty-ui/package.json`, `node_modules/@tabler/icons-react/package.json` |
| `@sniptt/guards` | `0.2.0` | `^0.2.0` / `0.2.0` (multiple packages) | Runtime | Standard runtime type guards (`isNonEmptyString`, etc.). | `packages/*/package.json`, `packages/twenty-front/vite.config.ts` |

### 17.3 Backend (`packages/twenty-server` & `packages/twenty-shared`)

| Package | Installed Version | Declared Range | Category | Purpose & Usage Locations | Verification Source |
| --- | --- | --- | --- | --- | --- |
| `@nestjs/core` | `12.3.0` | `^12.3.0` (`twenty-server`) | Runtime | NestJS backend application framework (`src/app.module.ts`, `src/main.ts`). | `packages/twenty-server/package.json`, `node_modules/@nestjs/core/package.json` |
| `@nestjs/graphql` | `14.1.0` | `patch:@nestjs/graphql@npm%3A14.1.0#~/.yarn/patches/@nestjs-graphql-npm-14.1.0-a5b8f393ae.patch` | Runtime | GraphQL schema/resolver integration (Yarn patched). | `packages/twenty-server/package.json`, `node_modules/@nestjs/graphql/package.json` |
| `@graphql-yoga/nestjs` | `4.0.4` | `4.0.4` (`twenty-server`) | Runtime | GraphQL Yoga driver serving `/graphql`, `/metadata`, and `/admin-panel`. | `packages/twenty-server/package.json`, `src/app.module.ts` |
| `graphql` | `16.14.2` | `16.14.2` (`twenty-server`, `twenty-front`) | Runtime | Core GraphQL schema/execution runtime. | `packages/twenty-server/package.json`, `node_modules/graphql/package.json` |
| `typeorm` | `0.3.31` | `patch:typeorm@0.3.31#./patches/typeorm+0.3.31.patch` | Runtime | ORM and migration tooling (`src/database/typeorm/`, `twenty-orm/`, Yarn patched). | `packages/twenty-server/package.json`, `node_modules/typeorm/package.json` |
| `pg` | `8.12.0` | `8.12.0` (`twenty-server`) | Runtime | PostgreSQL driver (`PG_DATABASE_URL`, per-workspace schema isolation via `WorkspaceOrmManager`). | `packages/twenty-server/package.json`, `node_modules/pg/package.json` |
| `ioredis` | `5.10.1` | `5.10.1` (`twenty-server`) | Runtime | Redis client (`REDIS_URL`) for cache storage, locks, session storage, and queues. | `packages/twenty-server/package.json`, `node_modules/ioredis/package.json` |
| `bullmq` | `5.78.0` | `5.78.0` (`twenty-server`) | Runtime | Background job queues (`src/engine/core-modules/message-queue/`). | `packages/twenty-server/package.json`, `node_modules/bullmq/package.json` |
| `passport` / `jsonwebtoken` | `0.7.0` / `9.0.2` | `^0.7.0` / `9.0.2` (`twenty-server`) | Runtime | Authentication strategies (`jwt`, `google`, `microsoft`, `oidc`, `saml`) & JWT verification. | `packages/twenty-server/package.json`, `src/engine/core-modules/auth/` |
| `zod` | `4.6.7` | `^4.6.6` (`twenty-shared`, `twenty-ui`, `twenty-server`) | Runtime | Runtime schema validation (`twenty-shared/ai`, tool schemas, form/API schemas). | `packages/twenty-shared/package.json`, `node_modules/zod/package.json` |

### 17.4 AI, Agents & External Protocol SDKs

| Package | Installed Version | Declared Range | Category | Purpose & Verified Status | Verification Source |
| --- | --- | --- | --- | --- | --- |
| `ai` (Vercel AI SDK) | `7.0.126` | `7.0.126` (`twenty-server`, `twenty-front`) | Integration / Runtime | Core AI orchestration, tool calling (`ToolSet`), and chat streaming (`ai-agent-execution/`, `ai-chat/`). | `packages/twenty-{server,front}/package.json`, `node_modules/ai/package.json` |
| `@ai-sdk/openai` | `4.0.83` | `^4.0.83` (`twenty-server`) | Integration | Server-side OpenAI provider used by `SdkProviderFactoryService` (`OPENAI_API_KEY`). | `packages/twenty-server/package.json`, `src/engine/metadata-modules/ai/ai-models/services/sdk-provider-factory.service.ts` |
| `@ai-sdk/anthropic` | `4.0.71` | `^4.0.71` (`twenty-server`) | Integration | Server-side Anthropic provider supported alongside OpenAI. | `packages/twenty-server/package.json`, `node_modules/@ai-sdk/anthropic/package.json` |
| `@ai-sdk/google` | `4.0.88` (resolved; `To verify` exact dir if needed) | `^4.0.87` (`twenty-server`) | Integration | Server-side Google Gemini provider declared in `twenty-server`. | `packages/twenty-server/package.json` |
| `@modelcontextprotocol/server` | `2.4.0` | `2.4.0` (`twenty-server`) | Integration | Server MCP endpoint (`/mcp`) in `AppModule`. | `packages/twenty-server/package.json`, `src/app.module.ts` |
| `openai` / `@openai/agents` | **Not installed** | **Not declared** | Integration | Proposed in FLOW spec drafts (`architecture.md`); **not** currently in `package.json` or `node_modules`. Phase 1 ADR required before adding vs. reusing existing `ai` + `@ai-sdk/openai`. | `packages/twenty-{server,front}/package.json`, `node_modules/` check (2026-11-28) |
| `@ai-sdk/react` | **Not installed** | **Not declared** | Integration | Not used; `twenty-front` implements custom AI chat hooks/state in `src/modules/ai-chat/`. | `packages/twenty-front/package.json`, `node_modules/` check (2026-11-28) |

### 17.5 Internal Workspace Packages (`packages/*`)

| Internal Package | Name / Version | Role | Build Status (2026-11-28) |
| --- | --- | --- | --- |
| `packages/twenty-front` | `twenty-front` | React 19 + Vite 8 CRM web application | Vite dev verified (`allowedHosts` E2B fix applied); full prod `vite build` & `tsgo` not run/OOM in 3.8 GiB sandbox |
| `packages/twenty-server` | `twenty-server` | NestJS 12 + GraphQL Yoga + TypeORM CRM backend & workers | SWC `nest build` verified (`11,150` files); runtime blocked by missing Postgres/Redis in sandbox |
| `packages/twenty-shared` | `twenty-shared` | Shared types, constants, utils, `twenty-shared/ai` schemas, `twenty-shared/vite` | `nx build` & `tsgo` passed |
| `packages/twenty-ui` | `twenty-ui` (`2.66.0`) | Shared React UI component library, Display P3 CSS theme tokens, Tabler icons | `nx build` & `tsgo` passed |
| `packages/twenty-front-component-renderer` | `twenty-front-component-renderer` | Sandboxed front-component renderer required by `twenty-front` AI chat previews | `nx build` passed (prerequisite for `twenty-front` Vite optimization) |
| `packages/twenty-emails` | `twenty-emails` | Email templates built with Vite SSR | `nx build` passed |
| `packages/twenty-oxlint-rules` | `twenty-oxlint-rules` | Custom oxlint rules & i18n unlocalized-string checker | `nx build` passed |
| `packages/twenty-client-sdk` | `twenty-client-sdk` (`2.66.0`) | Generated/packaged client SDK assets copied into `twenty-server` dist | `nx build` passed |
| `packages/twenty-sdk` | `twenty-sdk` (`2.66.0`) | App/extension SDK | `nx build` passed |
| `packages/twenty-e2e-testing` | `twenty-e2e-testing` | Playwright E2E test suite | Inspected manifest only (`To verify` runtime against full stack) |
| Other workspace packages | `twenty-cli`, `twenty-companion`, `twenty-docs`, `twenty-website`, `twenty-utils`, `twenty-zapier`, `twenty-agent-skills`, `twenty-claude-skills`, `create-twenty-app` | CLI, desktop companion, Mintlify docs, Next.js marketing site (out of FLOW CRM scope), setup scripts, Zapier integration, skill packs | Inspected manifests; out of immediate CRM app scope (`twenty-apps` & `twenty-docker` contain no `package.json`) |

### 17.6 Key Non-Secret Environment Configuration Names

Verified in `packages/twenty-front/.env.example`, `packages/twenty-front/vite.config.ts`, `packages/twenty-server/.env.example`, and `sdk-provider-factory.service.ts`:

- **Frontend (`packages/twenty-front`):** `REACT_APP_PORT` (default `3001`), `REACT_APP_SERVER_BASE_URL` (default `http://localhost:3000`), `VITE_HOST`, `VITE_ALLOWED_HOSTS`, `VITE_BUILD_SOURCEMAP`, `IS_DEBUG_MODE`, `SSL_CERT_PATH`, `SSL_KEY_PATH`, `E2B_SANDBOX`.
- **Backend (`packages/twenty-server`):** `PG_DATABASE_URL`, `REDIS_URL`, `SERVER_URL`, `APP_SECRET`, `OPENAI_API_KEY` (and optional `ANTHROPIC_API_KEY` / `GEMINI_API_KEY`), `CLICKHOUSE_URL` (optional analytics), `STORAGE_TYPE` / storage keys.
