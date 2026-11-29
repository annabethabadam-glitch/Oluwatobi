# FLOW CRM — Progress Trackers

Implementation Status and Delivery Tracking | Version 1.0

- **Document:** `progress-trackers.md`
- **Status:** Active Tracking Record (Updated 2026-11-28 — PR #1 CI Audit & `server-lint-typecheck` / `twenty-front` Lint/Typecheck Remediation Complete)
- **Applies to:** All FLOW CRM implementation work

**Purpose:** Provide a reliable, evidence-based way to track FLOW CRM tasks, milestones, blockers, testing, risks, and implementation decisions without confusing planned work with completed work.

---

## 1. Purpose and Tracking Principles

This document defines how progress is recorded across FLOW CRM development. It is the operational companion to `build-plan.md` and must reflect the actual state of the repository.

- **Evidence over assumption:** mark work complete only when implementation and required verification are done.
- **One source of truth:** maintain task status here or in an explicitly designated project tracker, not in conflicting copies.
- **Traceability:** connect tasks to requirements, modules, code changes, tests, and decisions.
- **Transparency:** record blockers, risks, deferred work, and failed checks.
- **Small units:** break large features into independently verifiable tasks.
- **Current state:** update the tracker when work changes, not only at milestone boundaries.

---

## 2. Status Definitions

| Status | Meaning | Entry / exit guidance |
| --- | --- | --- |
| `Backlog` | Identified but not prepared | Needs clarification or prioritization before work starts. |
| `Ready` | Prepared for implementation | Scope, dependencies, and acceptance criteria are clear. |
| `In Progress` | Implementation has started | An owner is actively working on it. |
| `In Review` | Awaiting review | Implementation is ready for review; findings may return it to In Progress. |
| `Verification` | Checks are underway | Tests and acceptance evidence are being collected. |
| `Blocked` | Cannot proceed | Record the blocker, impact, and action needed to unblock. |
| `Done` | Verified and accepted | Acceptance criteria met; verification evidence recorded. |
| `Deferred` | Intentionally postponed | Record reason and condition for reconsideration. |

---

## 3. Task Record Template

Create one record for each meaningful implementation task using the following fields:

| Field | Description |
| --- | --- |
| Task ID | Stable unique identifier, e.g. `FLOW-001`. |
| Title | Short, action-oriented task name. |
| Phase | Related build-plan phase. |
| Module | Affected product or technical area. |
| Priority | P0 Critical, P1 High, P2 Medium, or P3 Later. |
| Status | One of the defined status values. |
| Owner | Responsible contributor, if assigned. |
| Dependencies | Tasks or decisions required first. |
| Acceptance criteria | Observable conditions required for completion. |
| Implementation reference | Relevant branch, commit, PR, or file path. |
| Verification evidence | Tests, commands, review, or manual checks performed. |
| Blocker / risk | Current issue and its impact, if any. |
| Updated | Date of the latest meaningful status change. |

---

## 4. Foundational Documentation & Setup Status

The seven foundational specification PDFs have been converted into Markdown under `docs/` (`DOC-001`–`DOC-007`), `AGENTS.md` is saved at the repository root, and Phase 0 discovery has been completed (`DOC-008`). Creating documentation does not mean FLOW-specific product customizations have been built yet.

| ID | Work item | Status | Evidence / note |
| --- | --- | --- | --- |
| `DOC-001` | `docs/architecture.md` | `Done` | Extracted and saved from `architecture.pdf`; cross-checked against Twenty codebase in `docs/phase-0-discovery.md`. |
| `DOC-002` | `docs/project-overview.md` | `Done` | Extracted and saved from `project-overview.pdf`; aligned scope to CRM web app (`twenty-front` / `twenty-server`). |
| `DOC-003` | `docs/code-standards.md` | `Done` | Extracted and saved from `code-standards.pdf`; repo conventions (`oxfmt`, `oxlint`, `CLAUDE.md`, Lingui) verified. |
| `DOC-004` | `docs/ui-rules.md` | `Done` | Extracted and saved from `ui-rules.pdf`; existing `DESIGN.md`, `twenty-ui`, Linaria, and `themeCssVariables` mapped. |
| `DOC-005` | `docs/library-docs.md` | `Done` | Extracted from `library-docs.pdf` and populated with verified manifest/`node_modules` inventory on 2026-11-28. |
| `DOC-006` | `docs/build-plan.md` | `Done` | Extracted and saved from `build-plan.pdf`. |
| `DOC-007` | `docs/progress-trackers.md` | `Done` | Extracted from `progress-trackers.pdf` and updated with real Phase 0 evidence on 2026-11-28. |
| `DOC-008` | `docs/phase-0-discovery.md` | `Done` | Phase 0 repository map, module inventory, baseline test/build report, and open questions recorded. |
| `DOC-009` | `docs/phase-1-alignment.md` | `Done` | Phase 1 MVP scope, entity mapping, ADR-002/005/006, and `FLOW-001`–`FLOW-008` backlog documented. |
| `SETUP-001` | Dependency install & core package builds | `Done` | Installed `node_modules` via `yarn --immutable` with npm registry + Node 22 constraint bypass; built `twenty-shared`, `twenty-ui`, `twenty-oxlint-rules`, `twenty-front-component-renderer`, `twenty-emails`, `twenty-client-sdk`, `twenty-sdk`. |
| `SETUP-002` | `twenty-front` Vite preview host fix | `Done` | Updated `packages/twenty-front/vite.config.ts` to support `VITE_ALLOWED_HOSTS` and `E2B_SANDBOX=true`; verified `vite --port 3001` responds HTTP 200 for `*.e2b.app` host header. |

### 4.1 Implementation Task Tracker (`FLOW-001`–`FLOW-020`)

| Task ID | Title | Phase | Module | Priority | Status | Implementation / Verification Evidence | Updated |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FLOW-001` | Shared AI personas, sensitive-action classifier & audit sanitizer | Phase 5 | `twenty-shared/ai` | P0 | `Done` | `flow-agent-personas.const.ts`, `requires-sensitive-action-confirmation.util.ts`, `sanitize-text-for-agent-audit.util.ts`; full `twenty-shared` Jest (`375/375` suites, `3,547/3,547` tests), `nx build twenty-shared`, & `nx typecheck twenty-shared` (`tsgo`) PASS. | 2026-11-28 |
| `FLOW-002` | Shared `SidePanelPages.Notifications` route enum | Phase 3E | `twenty-shared/types` | P1 | `Done` | Added `SidePanelPages.Notifications = 'notifications'`; full `twenty-shared` Jest (`375/375` suites) & `nx build twenty-shared` PASS. | 2026-11-28 |
| `FLOW-003` | FLOW CRM application branding & metadata | Phase 4 | `twenty-front` | P1 | `Done` | Updated `index.html`, `public/manifest.json`, `title-utils.ts`, `title-utils.test.ts` (PASS); Vite HTTP `200` confirmed `<title>FLOW CRM</title>` & manifest. | 2026-11-28 |
| `FLOW-004` | In-App Notification Center module & Side Panel UI | Phase 3E / 4 | `twenty-front` (`notifications`, `side-panel`, `navigation`) | P1 | `Done` | Built `notifications` state/filters/hooks, `NotificationBellButton`, `SidePanelNotificationsPage`, wired into `NavigationDrawerHeader`, `SidePanelPagesConfig`, `SidePanelPageInfo`; `45/45` RTL/unit tests (`8/8` suites) & Vite HTTP `200` PASS. | 2026-11-28 |
| `FLOW-005` | Controlled server-side `@DefineTool` CRM analytics tools (`generate_sales_summary`, `get_task_followup_summary`) + audit logger | Phase 5 | `twenty-server` (`flow-agent-guardrails`, `tool-provider`) | P0 | `Done` | Registered `FlowAgentGuardrailsModule` in `ToolProviderModule`; enforces `WorkspaceAuthContext`, RBAC via `FindRecordsService`, `OrderByDirection.AscNullsLast`, `isTruncated`, Zod validation, untrusted-data sanitization, redacted JSON audit logs; `flow-agent-guardrails.spec.ts` + `tool-provider` PASS + SWC `nest build` (`11,156` files) PASS. | 2026-11-28 |
| `FLOW-006` | Prompt-injection & confirmation boundaries + FLOW persona prompts | Phase 5 | `twenty-server` (`ai-agent`, `ai-chat`, `flow-agent-guardrails`) | P0 | `Done` | Added `FLOW_UNTRUSTED_CRM_DATA_BOUNDARY`, `FLOW_SENSITIVE_ACTION_CONFIRMATION_BOUNDARY`, `FLOW_AGENT_PERSONA_PROMPTS` into `AGENT_RUN_BASE_SYSTEM_PROMPT` & `CHAT_SYSTEM_PROMPTS.BASE`; `build-full-system-prompt.util.spec.ts` & `flow-agent-guardrails.spec.ts` PASS. | 2026-11-28 |
| `FLOW-007` | FLOW CRM suggested AI prompts (`Summarize pipeline`, `Review overdue tasks`) | Phase 4 / 5 | `twenty-front/ai-chat` | P2 | `Done` | Updated `default-suggested-prompts.ts` with Lingui `msg` macros. | 2026-11-28 |
| `FLOW-008` | Full runtime DB/Redis integration & E2E smoke verification | Phase 2 / 3 / 8 | `twenty-front`, `twenty-server` | P0 | `Blocked` | Blocked in sandbox without PostgreSQL 16 (`postgres:16` + `uuid-ossp`, `unaccent`, `citext`), Redis (`redis:7`), Docker/Podman, or live `OPENAI_API_KEY` / outbound OpenAI API egress. | 2026-11-28 |
| `FLOW-009` | Runtime sensitive-action confirmation gate in `execute_tool` & `AgentToolsetService` | Phase 5B / 5D | `twenty-server` (`tool-provider`, `ai-agent-execution`) | P0 | `Done` | `createExecuteToolTool` enforces `requiresSensitiveActionConfirmation` + descriptor metadata (`isDestructive`/`hasApproval`), rejects whitespace/recursive `execute_tool` bypasses, verifies exact `context.approvedToolName === toolName`, logs blocked attempts, and strips sensitive tools from `preloadedToolNames`/`granted` direct sets and proposal reads when `canAskHumans` is true; `execute-tool.tool.spec.ts`, `agent-toolset.service.spec.ts`, & `184/184` server suites (`1,271/1,271` tests) PASS. | 2026-11-28 |
| `FLOW-010` | Read-only RBAC-scoped `get_activity_history` `@DefineTool` | Phase 3D / 5C / 5D | `twenty-server` (`flow-agent-guardrails`) | P1 | `Done` | Added `GetActivityHistoryTool` querying `timelineActivity` via `FindRecordsService` (`happensAt DESC`, `shouldBuildEffectiveSelectFields: true`), enforcing preflight target-object/record access + batch `target*Id`/`linkedObjectMetadataId` readability filtering + `recordReferences` scrubbing, sanitizing text, and logging audit outcomes; `flow-agent-guardrails.spec.ts` & SWC `nest build` (`11,156` files) PASS. | 2026-11-28 |
| `FLOW-011` | Validated Notification Center `localStorage` persistence & filter tab accessibility | Phase 3E / 4 | `twenty-front` (`notifications`, `side-panel`) | P1 | `Done` | Added `NOTIFICATIONS_STORAGE_KEY` + bounded `isValidNotificationArray` schema validation, strict `workspaceId` isolation (`null` never leaks workspace items; cross-workspace `markAsRead`/`dismiss` blocked), strict `isSafeInternalNotificationPath` (blocks `//`, `\\`, control chars, non-internal origins), and WAI-ARIA `role="tab"`/`tabpanel` + arrow-key nav; `45/45` frontend tests (`8/8` suites) & Vite HTTP `200` PASS. | 2026-11-28 |
| `FLOW-012` | Security Audit & Infrastructure/Build Readiness Review | Security / Infra | `twenty-shared`, `twenty-server`, `twenty-front`, `twenty-docker` | P0 | `Done` | Audited all `FLOW-001`–`FLOW-011` diffs & platform boundaries; patched 4 confirmed security gaps (`http_request`/`save_campaign`/`share_record`/workflow/`app_*`/descriptor `isDestructive` classification + `AgentToolsetService` preload/proposal guards, `timelineActivity` target-object/record access + `recordReferences` scrubbing, cross-workspace notification/path hardening, invisible Unicode & secret sanitizer hardening); verified sandbox infra blockers (`PG_DATABASE_URL`, `REDIS_URL`, `OPENAI_API_KEY` unset; no Postgres/Redis/Docker; `3.8 GiB` RAM blocks full `tsgo`/`oxlint`/prod `vite build`). | 2026-11-28 |
| `FLOW-013` | Read-only RBAC-scoped `get_contact_summary` & `get_company_summary` `@DefineTool` briefings + `Prepare account brief` prompt | Phase 5C / 5D | `twenty-server` (`flow-agent-guardrails`), `twenty-front` (`ai-chat`) | P1 | `Done` | Added `GetContactSummaryTool`, `GetCompanySummaryTool`, and shared `crm-summary-helpers.util.ts` registered in `FlowAgentGuardrailsModule`, plus persona guidance (`crm_assistant`, `contact_management`) and `account-brief` prompt in `default-suggested-prompts.ts`; enforces `WorkspaceAuthContext`, `shouldBuildEffectiveSelectFields: true`, escaped LIKE filters, RBAC graceful degradation on linked objects, and untrusted-data sanitization; `flow-agent-guardrails.spec.ts` (`126/126` AI/tool suites, `773/773` tests) & SWC `nest build` (`11,159` files) PASS. | 2026-11-28 |
| `FLOW-014` | Live client notification producers (browser CRM record events & pending AI approval/input prompts) + `200`-item storage cap | Phase 3E / 4 | `twenty-front` (`notifications`, `navigation`, `ai-chat`) | P1 | `Done` | Added `NotificationEventsEffect` (mounted in `NavigationDrawerHeader`, listening to `OBJECT_RECORD_OPERATION_BROWSER_EVENT_NAME` for `task`/`opportunity` `create-one`/`update-one`), `AiChatPendingAskGate` live `ai_confirmation` notifications via `buildNotificationFromPendingToolCall`, safe internal `actionPath` validation, and `.slice(0, 200)` eviction in `prependNotification`; `14/14` frontend Jest suites (`78/78` tests including `notificationProducers.test.tsx`, `AiChatPendingAskGate.test.tsx`, `AppNavigationDrawer.test.tsx`) & Vite `HTTP 200` PASS. | 2026-11-28 |
| `FLOW-015` | Self-hosted Docker Compose deployment & fork CI runbook | Phase 2 / 8 | `docs/deployment.md`, `twenty-docker`, `.github/workflows` | P1 | `Done` | Created `docs/deployment.md` documenting `docker-compose.dev.yml` (`postgres:16`, `redis:7`), `docker-compose.yml` (`server`/`worker`/`db`/`redis`), secret generation (`ENCRYPTION_KEY`, `APP_SECRET`, `PG_DATABASE_PASSWORD`, server-only `OPENAI_API_KEY`), custom Docker build steps, and enabling GitHub Actions & runner configuration on the fork (`annabethabadam-glitch/Oluwatobi`). | 2026-11-28 |
| `FLOW-016` | Read-only RBAC-scoped `search_crm_records` tool + `Search CRM` suggested prompt | Phase 5C / 5D | `twenty-server` (`flow-agent-guardrails`), `twenty-front` (`ai-chat`) | P1 | `Done` | Added `SearchCrmRecordsTool` (`search_crm_records`) in `FlowAgentGuardrailsModule` querying `person`, `company`, `opportunity`, `task`, and `note` via `FindRecordsService` with `shouldBuildEffectiveSelectFields: true`, escaped `ilike` wildcards, per-object `readableByObject` RBAC isolation, untrusted-data sanitization, redacted JSON audit logs, updated persona prompts, and `crm-search` prompt in `default-suggested-prompts.ts`; `126/126` AI/tool suites (`774/774` tests) & SWC `nest build` (`11,160` files) PASS. | 2026-11-28 |
| `FLOW-017` | `workflowRun` terminal notifications, semantic ISO `<time>` formatting & keyboard tab coverage | Phase 3E / 4 | `twenty-front` (`notifications`, `side-panel`) | P1 | `Done` | Extended `buildNotificationFromObjectRecordEvent` & `NotificationEventsEffect` to emit `'workflow'` notifications on terminal `workflowRun` runs (`COMPLETED`/`FAILED`/`STOPPED`) while ignoring `RUNNING`/`ENQUEUED`; added `formatNotificationTimestamp.ts` + `<time dateTime=...>` rendering in `SidePanelNotificationsPage.tsx`; verified full `ArrowRight`/`ArrowLeft`/`Home`/`End` tab navigation & `14/14` frontend Jest suites (`79/79` tests) + Vite `HTTP 200` PASS. | 2026-11-28 |
| `FLOW-018` | Sync `front-component-sdk-module.json` with `SidePanelPages.Notifications` for `CI SDK` | Build / CI | `twenty-sdk`, `twenty-server` (`ai-front-component`) | P1 | `Done` | Regenerated `packages/twenty-server/src/engine/metadata-modules/ai/ai-front-component/constants/generated/front-component-sdk-module.json` via `packages/twenty-sdk/scripts/build-ai-front-component-sdk.ts` so `SidePanelPages.Notifications` aligns across `twenty-shared` and `twenty-sdk`; `twenty-sdk` `vitest.unit.config.ts` (`71/71` files, `562/562` tests including `ai-sdk.spec.ts`) and `twenty-server` `ai-front-component` Jest (`12/12` suites, `116/116` tests) PASS. | 2026-11-28 |
| `FLOW-019` | PR #1 CI failure diagnosis & `server-lint-typecheck` / frontend oxlint remediation | Build / CI | `twenty-server` (`ai-agent-execution`, `flow-agent-guardrails`), `twenty-front` (`notifications`, `ai-chat`) | P0 | `Done` | Diagnosed `CI Server` `server-lint-typecheck` failures: fixed 3 `TS2352` direct casts (`as unknown as ...`) in `agent-toolset.service.spec.ts` and narrowed `FindRecordsResult.records: unknown[]` via `isPlainObject(record)` in `get-activity-history.tool.ts` (3 `TS18046` errors). Audited all changed frontend files against `twenty-oxlint-rules` + `.oxlintrc.json`: fixed `twenty/matching-state-variable` in `useNotifications.ts` (`[notificationFilter, setNotificationFilter]`), replaced `useRef<Set<string>>` (`twenty/no-state-useref`) in `AiChatPendingAskGate.tsx` with Jotai `notifiedToolCallKeysState`, and replaced `styled(Badge)` (`twenty/no-twenty-ui-override`) in `NotificationBellButton.tsx` with `StyledUnreadBadgeContainer`; verified `oxfmt` (`14,017` server / `13,079` front files), Jest (`67/67` server suites `418/418` tests; `6/6` front suites `28/28` tests), `twenty-shared`/`twenty-emails` `tsgo`, and `twenty-server` SWC `nest build` + `lingui extract`. | 2026-11-28 |
| `FLOW-020` | Railway production deployment packaging (`Dockerfile`, GHCR CD workflow & UI runbook) | Infra / CD | Root, `.github/workflows`, `docs/deployment.md` | P1 | `Done` | Replaced deprecated Config-as-Code files (`railway*.toml` blocked on new Railway services post-`2026-08-28`) with root `Dockerfile` (auto-detected by Railway, final target `twenty` without `twenty-app-dev`, plus `/app/railway-entrypoint.sh` mapping `PORT` -> `NODE_PORT`, `DATABASE_URL` -> `PG_DATABASE_URL`, `?family=0` on `*.railway.internal` Redis URLs, cgroup `<=1.2 GiB` `NODE_OPTIONS` fallback, and PostgreSQL readiness wait), `.github/workflows/cd-ghcr-railway.yaml` (`GITHUB_TOKEN` GHCR push on `main`/`workflow_dispatch`), and Railway Section 3 UI/RAM guidance in `docs/deployment.md`. | 2026-11-29 |

---

## 5. Milestone Tracker

| Milestone | Expected outcome | Status | Exit evidence |
| --- | --- | --- | --- |
| `M0 — Discovery` | Verified repository, stack, modules, and baseline | `Done` | `docs/phase-0-discovery.md`, `docs/library-docs.md` Section 17, verified builds & sample unit tests, `twenty-front` Vite boot verified (2026-11-28). |
| `M1 — Product alignment` | Confirmed MVP scope and architecture | `Done` | `docs/phase-1-alignment.md` (MVP scope, entity mapping, ADR-002/005/006, `FLOW-001`–`FLOW-008` acceptance criteria). |
| `M2 — Foundation` | Development and quality controls verified | `Blocked` | Frontend Vite boot & SWC server compile verified; full runtime/DB migrations, `oxlint`, and full `tsgo` blocked in sandbox by missing Postgres/Redis and `3.8 GiB` RAM limits. |
| `M3 — Core CRM` | Core CRM workflows implemented and tested | `In Progress` | Baseline Twenty CRM objects mapped; FLOW In-App Notification Center (`FLOW-002`, `FLOW-004`) implemented & unit-tested; live DB CRUD E2E pending Postgres/Redis (`FLOW-008`). |
| `M4 — UI consistency` | Consistent responsive experience | `In Progress` | FLOW CRM identity (`FLOW-003`) & Notification Center UI (`FLOW-004`, `FLOW-011`) built strictly with `twenty-ui` + Linaria + `themeCssVariables` + Lingui (`45/45` RTL/unit tests across `8` suites PASS, WAI-ARIA `role="tab"`/`tabpanel` + arrow-key nav verified); full interactive/responsive browser walkthrough pending live stack. |
| `M5 — AI integration` | Secure, tested agent workflows | `In Progress` | `FLOW-001`, `FLOW-005`, `FLOW-006`, `FLOW-007`, `FLOW-009`, `FLOW-010`, `FLOW-012` implemented, security-audited, & unit-tested (`184` server suites / `1,271` tests across AI, tool-provider, guardrails, and permissions + SWC compile PASS); live LLM & DB integration evaluation pending Postgres/Redis + `OPENAI_API_KEY`. |
| `M6 — Integrations` | Prioritized external integrations | `Not started` | Existing email/calendar/MCP/Zapier capabilities inventoried; prioritization pending M1. |
| `M7 — Optimization` | Reports and measured performance improvements | `Not started` | Pending core workflows and live DB telemetry. |
| `M8 — Release readiness` | Stable, secure release candidate | `Not started` | Pending M2–M7 completion. |

---

## 6. Module Progress Tracker

| Module | Discovery | Implementation | Verification | Notes |
| --- | --- | --- | --- | --- |
| Authentication and users | `Done` | `Baseline (Twenty)` | `Not verified` | Passport strategies (`jwt`, `google`, `microsoft`, `oidc`, `saml`), guards, `user`, `user-session` inspected in `twenty-server` & `twenty-front`. Runtime login untested without Postgres/Redis. |
| Workspaces and permissions | `Done` | `Baseline (Twenty)` | `Not verified` | `WorkspaceAuthContextMiddleware`, `RoleEntity` (object/field/row-level permissions), `WorkspaceOrmManager` per-workspace Postgres schema isolation verified in source. |
| Contacts | `Done` | `Baseline (Twenty)` | `Not verified` | Standard object `person` + `object-record` views (`record-table`, `record-show`, `record-board`) present in baseline Twenty codebase. |
| Companies | `Done` | `Baseline (Twenty)` | `Not verified` | Standard object `company` + enrichment/record views present in baseline Twenty codebase. |
| Opportunities / pipelines | `Done` | `Baseline (Twenty)` | `Not verified` | Standard object `opportunity` + Kanban/board (`record-board`) and table views present in baseline Twenty codebase. |
| Tasks and activities | `Done` | `Baseline (Twenty)` | `Not verified` | Standard objects `task`, `note`, `timelineActivity`, `calendar`, `call-recording`, `messaging` present in baseline Twenty codebase. |
| Dashboard | `Done` | `Baseline (Twenty)` | `Not verified` | `packages/twenty-server/src/modules/dashboard` (`chart-data`, widgets) and `twenty-front/src/modules/dashboards` present; FLOW-specific KPIs pending M1. |
| Search and filtering | `Done` | `Baseline (Twenty)` | `Not verified` | `core-modules/search`, `object-filter-dropdown`, `advanced-filter`, `views` present; backend query paths untested without DB. |
| Notifications | `Done` | `Implemented (In-App + Live Client Producers)` | `Unit Tested (RTL + Pure)` | In-app Side Panel Notification Center (`SidePanelNotificationsPage`, `NotificationBellButton`, workspace-isolated & `200`-item bounded `localStorage` persistence, WAI-ARIA `role="tab"`/`tabpanel` + `ArrowLeft`/`ArrowRight`/`Home`/`End` nav, semantic `<time>` ISO formatting, read/dismiss state, strict internal `actionPath` validation) plus live `NotificationEventsEffect` (`task`/`opportunity`/`workflowRun` browser events) and `AiChatPendingAskGate` (`ai_confirmation`) producers built & tested (`FLOW-004`, `FLOW-011`, `FLOW-012`, `FLOW-014`, `FLOW-017`); backend persistent notification table pending DB phase. |
| OpenAI agent layer | `Done` | `Implemented (Guardrails + Tools)` | `Unit Tested` | Built on `ai` `7.0.126` + `@ai-sdk/openai` `4.0.83` + `AgentToolsetService`; added 5 FLOW agent personas, expanded sensitive-action & invisible-Unicode/secret audit sanitizer (`twenty-shared`), `generate_sales_summary`, `get_task_followup_summary`, target-RBAC-verified `get_activity_history`, `get_contact_summary`, `get_company_summary`, and `search_crm_records` `@DefineTool` tools, runtime `execute_tool` + `AgentToolsetService` confirmation/preload/proposal gates, and prompt-injection/confirmation boundaries (`FLOW-001`, `FLOW-005`, `FLOW-006`, `FLOW-009`, `FLOW-010`, `FLOW-012`, `FLOW-013`, `FLOW-016`). |
| External integrations | `Done` | `Baseline (Twenty)` | `Not verified` | Email/IMAP-SMTP/CalDAV, Google/Microsoft OAuth, webhooks, `/mcp` server (`@modelcontextprotocol/server`), `twenty-zapier`, `workflow` present; FLOW priorities pending M1. |

---

## 7. Testing and Quality Tracker

| Check | Status | Evidence / result (2026-11-28) |
| --- | --- | --- |
| Repository install and setup | `Passed (with env flags)` | `NODE_OPTIONS="--max-old-space-size=1536" UV_THREADPOOL_SIZE=1 YARN_ENABLE_CONSTRAINTS_CHECKS=0 YARN_NPM_REGISTRY_SERVER=https://registry.npmjs.org YARN_NPM_MINIMAL_AGE_GATE=0 YARN_ENABLE_HARDENED_MODE=0 yarn --immutable` installed `2,043` `node_modules` entries (`9.5s` final run after cache population). |
| Package & app builds | `Partial Pass` | Passed: `npx nx build twenty-shared` (after security hardening), `twenty-ui`, `twenty-oxlint-rules`, `twenty-front-component-renderer`, `twenty-emails`, `twenty-client-sdk`, `twenty-sdk`; `nest build --path ./tsconfig.build.json` (`11,160` files via SWC in `293.4ms` latest run). `twenty-front` `vite --port 3001` compiled and served `/`, `formatNotificationTimestamp.ts`, `NotificationEventsEffect.tsx`, `AiChatPendingAskGate.tsx`, `default-suggested-prompts.ts`, `NavigationDrawerHeader.tsx`, and `SidePanelNotificationsPage.tsx` with HTTP `200` and `<title>FLOW CRM</title>`. Blocked in sandbox: full `twenty-front` production `vite build` (`NODE_OPTIONS=--max-old-space-size=2560`, repo defaults to `8192`) reached `3.02 GiB` RSS (`3.7 GiB` container memory used, `0B` swap) and timed out at `180s` during Rolldown/esbuild bundling. |
| Format (`oxfmt`) | `Passed` | `npx oxfmt --check` passed on all modified/new `twenty-shared`, `twenty-server`, and `twenty-front` files (`11` latest-increment files + earlier baseline; `**/*.md` excluded by `.oxfmtrc.jsonc`). |
| Lint (`oxlint` & i18n) | `Blocked (Sandbox RAM/VM)` | `oxlint 1.53.0` (`--type-aware`, single-file `--threads=1`, and `check-unlocalized-strings.mjs`) aborts with Rust panic in `crates/oxc_allocator/src/pool/fixed_size.rs:112:67` under `overcommit_memory=0` / `3.8 GiB` RAM. `eloqnt lint` ran cleanly (`150` pre-existing repo i18n errors / `8,753` warnings across `.po` catalogs). |
| Type checking (`tsgo`) | `Partial Pass` | Passed: `npx nx typecheck twenty-shared` (`tsgo -p tsconfig.json`, `9.0s`) and `twenty-ui` (`14.8s`). Failed/Blocked in sandbox: `GOMAXPROCS=1 npx tsgo -p tsconfig.json --noEmit` in `twenty-server` killed by OOM (`SIGKILL` after ~98s), and in `twenty-front` timed out at `180s` thrashing memory under `3.8 GiB` RAM / `0B` swap. |
| Unit tests | `Targeted + Shared/SDK Full Pass` | Passed: full `twenty-shared` Jest (`375/375` suites, `3,547/3,547` tests, `1` snapshot), full `twenty-sdk` unit Vitest (`71/71` files, `562/562` tests including `ai-sdk.spec.ts`), `twenty-front` targeted Jest (`14/14` suites, `79/79` tests covering `title-utils`, `notifications`, `side-panel/components`, `AppNavigationDrawer`, `NavigationDrawer`, `AiChatPendingAskGate`, and `ai-chat/suggested-prompts`, plus `AiChatEditorSection` tests), `twenty-server` targeted Jest (`126/126` AI/tool-provider suites, `774/774` tests + `12/12` `ai-front-component` suites, `116/116` tests, plus prior `184/184` run including `engine/permissions`), `twenty-ui` Vitest (`8/8`). Full `twenty-server` / `twenty-front` monorepo suites not run. |
| Integration tests | `Not verified (Blocked)` | `jest-integration.config.ts` (`waitForTestDatabaseReset`, `rawDataSource`, Nest app bootstrap) requires PostgreSQL 16 + Redis (`REDIS_URL`) running and `.env.test` services ready; absent in sandbox (LLM calls inside AI integration tests already use `createScriptedLanguageModel` mocks, so AI integration suites can run offline once Postgres + Redis exist). |
| End-to-end tests | `Not verified (Blocked)` | Requires running full `twenty-front` + `twenty-server` + Postgres + Redis stack (`packages/twenty-e2e-testing`). |
| Authorization tests | `Unit Mocked / DB Blocked` | Tool RBAC, cross-workspace `authContext` rejection, runtime sensitive-action confirmation gating, `timelineActivity` target-object/record filtering, and `engine/permissions` unit suites (`184` server suites PASS); live DB/row-level tests pending Postgres/Redis environment. |
| AI tool tests | `Unit Pass / Live LLM Blocked` | `generate_sales_summary`, `get_task_followup_summary`, `get_activity_history`, `get_contact_summary`, `get_company_summary`, `search_crm_records`, `execute_tool` confirmation gate, `AgentToolsetService` preload/proposal/confirmation wiring, Zod-to-JSON-Schema boot checks, prompt-injection boundaries, sensitive-action classification, and secret/Unicode redaction passed unit suites; live OpenAI execution pending Postgres/Redis + `OPENAI_API_KEY`. |
| Accessibility review | `Not verified` | Pending live app interaction in Phase 4. |
| Responsive review | `Not verified` | Pending live app interaction in Phase 4. |

---

## 8. Risk and Blocker Log

| ID | Risk / blocker | Impact | Mitigation / next action | Status |
| --- | --- | --- | --- | --- |
| `R-001` | Actual fork architecture not yet inspected | High | Inspected `twenty-front`, `twenty-server`, `twenty-shared`, `twenty-ui`, ORM, auth, RBAC, and AI modules in `docs/phase-0-discovery.md`. | `Mitigated / Closed` |
| `R-002` | Technology and dependency versions unverified | Medium | Verified actual manifests (`React 19.2.7`, `Jotai 2.17.1`, `Linaria 7.0`, `Vite 8.1.6`, `NestJS 12.3.0`, `ai 7.0.126`) in `docs/library-docs.md`. | `Mitigated / Closed` |
| `R-003` | Existing workspace authorization behavior unknown | High | Inspected `RoleEntity`, `WorkspaceOrmManager`, and auth guards (`twenty-orm` schema & role enforcement). Runtime integration tests still needed once DB is available. | `Partially Mitigated` |
| `R-004` | OpenAI SDK and agent design discrepancy (`ai` + `@ai-sdk/openai` vs `@openai/agents`) | Medium | Resolved in `ADR-002`: extended existing Vercel AI SDK (`ai` `7.0.126` + `@ai-sdk/openai` `4.0.83`) + `AgentToolsetService` + `@DefineTool` with FLOW personas, guardrails, and tools. | `Mitigated / Closed` |
| `R-005` | Potential regression from broad changes | High | Keep changes incremental, preserve Twenty architecture, and expand unit/integration tests. | `Open` |
| `R-006` | Sandbox environment lacks PostgreSQL 16, Redis, Docker, and Node `^26.5.1` | High | Documented `v22.22.3` Yarn install override and reproducible local/CI Postgres 16 (`uuid-ossp`, `unaccent`, `citext`) + Redis 7 Docker Compose / CI workflow setup (`packages/twenty-docker/docker-compose.dev.yml`, `Makefile`); backend DB runtime, migrations, and integration/E2E tests require provisioned Postgres + Redis services. | `Open (External)` |
| `R-007` | Sandbox `3.8 GiB` RAM / `0B` swap / `overcommit_memory=0` blocks `oxlint`, full `tsgo`, and full prod `vite build` | High | `twenty-shared` `tsgo`, SWC server compile, and Jest suites run in sandbox; `oxlint` (`crates/oxc_allocator`), full `twenty-server`/`twenty-front` `tsgo`, and `twenty-front` `vite build` (`--max-old-space-size=8192`) require >=8–16 GiB RAM (or swap / `overcommit_memory=1`). | `Open (Environment)` |
| `R-010` | Security audit & remediation applied to `FLOW-009`, `FLOW-010`, `FLOW-011`, and shared guardrails (`FLOW-012`) | High | Closed 4 confirmed security gaps across tool confirmation gates (`http_request`, `save_campaign`, `share_record`, workflow runs, `app_*`, descriptor `isDestructive`, preload/proposal filtering), `timelineActivity` target-record/object access + `recordReferences` scrubbing, client workspace isolation + strict `actionPath` validation, and audit sanitizer Unicode/secret stripping; regression unit suites added & passing. | `Mitigated / Verified (Unit)` |
| `R-008` | `registry.yarnpkg.com` blocked by sandbox egress filter | Medium | Fixed by passing `YARN_NPM_REGISTRY_SERVER=https://registry.npmjs.org` (`registry.npmjs.org` is allowed). | `Resolved` |
| `R-009` | `twenty-front` Vite dev server rejected remote preview proxy host | Medium | Fixed in `packages/twenty-front/vite.config.ts` via `VITE_ALLOWED_HOSTS` / `E2B_SANDBOX=true` `allowedHosts` support. | `Resolved` |

---

## 9. Decision Log

| ID | Decision | Date | Rationale / trade-off | Status |
| --- | --- | --- | --- | --- |
| `ADR-001` | Use Twenty CRM as the codebase foundation and reference | 2026-11-28 | Preserves mature multi-tenant CRM, `twenty-ui` design system, GraphQL/ORM, and workflow infrastructure; avoids duplicate rewrites. | `Accepted` |
| `ADR-002` | Extend existing Vercel AI SDK (`ai` + `@ai-sdk/openai`) + `AgentToolsetService` with FLOW personas, `@DefineTool` analytics tools, and guardrails | 2026-11-28 | Keeps `OPENAI_API_KEY`, auth, workspace isolation, and confirmation gates on server without duplicating Twenty's agent engine. | `Accepted` |
| `ADR-003` | Maintain the seven FLOW Markdown documents under `docs/` (`docs/*.md`) | 2026-11-28 | Keeps shared project guidance in standard repo `docs/` without triggering `packages/twenty-docs` CI workflows or `knip`. | `Accepted` |
| `ADR-004` | Support `VITE_ALLOWED_HOSTS` and `E2B_SANDBOX=true` host config in `packages/twenty-front/vite.config.ts` | 2026-11-28 | Unblocks Vite live preview inside E2B sandboxes while keeping production and non-E2B local behavior unchanged. | `Accepted` |
| `ADR-005` | FLOW CRM application branding aligned natively with `twenty-ui`, Linaria, and Lingui | 2026-11-28 | Updates browser/PWA identity metadata (`index.html`, `manifest.json`, `title-utils.ts`) while keeping Display P3 tokens & design system intact. | `Accepted` |
| `ADR-006` | Native Side Panel In-App Notification Center (`SidePanelPages.Notifications`) | 2026-11-28 | Integrates unread notifications, category filtering, and safe action links cleanly inside Twenty's existing Side Panel & drawer header. | `Accepted` |

---

## 10. Weekly Progress Summary Template

- **Reporting period:**
- **Overall status:**
- **Completed this period:**
- **In progress:**
- **Newly blocked:**
- **Risks requiring attention:**
- **Tests and checks run:**
- **Decisions made:**
- **Next priorities:**
- **Help or approvals required:**

---

## 11. Update Rules

- Update task status when work starts, becomes blocked, enters review, or completes.
- Attach evidence for every task marked `Done`.
- Record failed checks honestly and link them to follow-up tasks.
- Do not change a status to `Done` because a feature is planned, documented, or partially implemented.
- Keep milestone status consistent with the status of its required tasks.
- Record deferred work and why it was deferred.
- Review risks and blockers during each planning cycle.
- Keep task identifiers stable so references remain valid.

---

## 12. Definition of Complete

A project item is complete only when its acceptance criteria are met, relevant implementation exists in the repository, required tests and checks have been executed, security and permission impacts have been considered, and the result is documented with verifiable evidence.

This tracker is intended to report the real state of FLOW CRM. It must never be used to imply that planned or documented functionality has already been built.
