# FLOW CRM — Phase 1 Product Definition & Architecture Alignment

- **Date:** 2026-11-28
- **Branch:** `arena/4988e71d-oluwatobi`
- **Milestone:** `M1 — Product alignment`
- **Status:** Approved Alignment Specification

---

## 1. Purpose

This document translates the FLOW CRM product specifications (`docs/project-overview.md`, `docs/architecture.md`, `docs/ui-rules.md`) into concrete, repository-aligned implementation decisions on top of the Twenty CRM monorepo (`packages/twenty-shared`, `packages/twenty-ui`, `packages/twenty-front`, `packages/twenty-server`).

---

## 2. Target Users & Approved MVP Scope

### 2.1 Target Users

- Individual sales professionals, freelancers, and small-to-growing B2B teams
- Sales, business development, customer relationship, and workspace admin teams collaborating in shared multi-tenant workspaces

### 2.2 MVP Scope (In Scope)

1. **Application Identity & Shell (`packages/twenty-front`):**
   - FLOW CRM branding (`index.html`, `manifest.json`, `title-utils.ts`) while preserving `twenty-ui` Display P3 tokens, Linaria styling, Lingui i18n, and `NavigationDrawer` + `SidePanel` shell.
2. **Core CRM Entities & Views (`packages/twenty-front` + `packages/twenty-server`):**
   - Contacts (`person`), Companies (`company`), Opportunities & Pipeline (`opportunity`), Tasks & Activities (`task`, `note`, `timelineActivity`), Search & Saved Views, Dashboard (`page-layout` / `dashboard`), Workspace & RBAC (`role`, `user-workspace`, `workspace-invitation`).
3. **In-App Notification Center (`packages/twenty-front`):**
   - Native Side Panel Notification Center (`SidePanelPages.Notifications`) + header bell indicator (`NotificationBellButton`) supporting the 6 FLOW categories (`task_reminder`, `assignment`, `opportunity_update`, `workflow`, `ai_confirmation`, `system`), filtering, mark-read, mark-all-read, and dismissal alongside existing `AppToaster`, `twenty-emails`, and `web-push`.
4. **OpenAI / Server-Side AI Agent Layer (`packages/twenty-shared` + `packages/twenty-server` + `packages/twenty-front`):**
   - Controlled server-side AI agents using existing `ai@7.0.126` + `@ai-sdk/openai@4.0.83` (`OPENAI_API_KEY`) + `AgentToolsetService` (`ToolRegistryService` + `@DefineTool`).
   - Five FLOW logical agent personas (`CRM Assistant`, `Contact Management`, `Sales Assistant`, `Task Management`, `Workflow Agent`).
   - Explicit FLOW CRM analytics tools (`generate_sales_summary`, `get_task_followup_summary`) respecting `WorkspaceAuthContext`, `workspaceId`, and object/record RBAC.
   - Prompt-injection boundary directives (treat retrieved CRM/external text strictly as untrusted data), sensitive-operation confirmation gates (`PROPOSE_TOOL_CALL_TOOL_NAME`), and redacted server-side audit logging.

### 2.3 Explicit Exclusions (Deferred Beyond MVP)

- Marketing site (`packages/twenty-website`)
- Mintlify docs customization (`packages/twenty-docs`)
- Desktop companion (`packages/twenty-companion`) and Zapier (`packages/twenty-zapier`)
- Billing / SaaS subscription changes
- Replacing Twenty's GraphQL/TypeORM/PostgreSQL multi-schema architecture with an incompatible persistence engine

---

## 3. Core Entity & Relationship Mapping

| FLOW Domain Concept | Twenty CRM Entity / Object | Key Fields & Relationships | Tenant / Permission Scope |
| --- | --- | --- | --- |
| User | `UserEntity` (`core`) | Email, name, workspaces (`UserWorkspaceEntity`), auth sessions | Global user auth + workspace membership |
| Workspace | `WorkspaceEntity` (`core`) | Subdomain, settings, `workspace_<id>` schema | Postgres schema + `WorkspaceAuthContextMiddleware` |
| Role & Permission | `RoleEntity`, `ObjectPermissionEntity`, `FieldPermissionEntity`, `RowLevelPermissionRuleEntity` | Object CRUD flags, field permissions, row predicates | Server-side via `PrincipalPermissionsReadService` / `TwentyORM` |
| Contact | Standard object `person` | Name, emails, phones, jobTitle, `companyId`, owner/createdBy, `tasks`, `notes`, `opportunities` | `WorkspaceOrmManager` scoped to caller role |
| Company | Standard object `company` | Name, domainName, industry/employees/ARR, address, `people`, `opportunities` | `WorkspaceOrmManager` scoped to caller role |
| Opportunity | Standard object `opportunity` | Name, `amount`, `stage`, `closeDate`, `pointOfContactId`, `companyId`, owner | `WorkspaceOrmManager` scoped to caller role |
| Task & Activity | Standard objects `task`, `note`, `timelineActivity` | Title, bodyV2, status, `dueAt`, `assigneeId`, `taskTargets`, `noteTargets` | `WorkspaceOrmManager` scoped to caller role |
| Dashboard | `PageLayoutEntity` + `dashboard` module | Tabs, graph/table/KPI widgets, visibility rules | Layout permissions (`PermissionFlagType.LAYOUTS`) |
| AI Agent | `AgentEntity`, `AgentChatThreadEntity` | Prompt, modelId, `roleId`, triggers, threads, tool call approvals | Server-side `AgentRunPersonaService` + `ToolExecutorService` |

---

## 4. Architecture Decisions (Phase 1)

### ADR-002: Extend Existing Vercel AI SDK + `AgentToolsetService` Instead of Adding `@openai/agents`

- **Context:** `architecture.md` mentions OpenAI Agents SDK while the repository already ships `ai@7.0.126` + `@ai-sdk/openai@4.0.83` (`OPENAI_API_KEY`), `AgentToolsetService`, `ToolRegistryService`, `DefinedToolRegistryService` (`@DefineTool`), and pausing human-confirmation tools (`PROPOSE_TOOL_CALL_TOOL_NAME`, `ASK_QUESTION_TOOL_NAME`, `REQUEST_FORM_TOOL_NAME`).
- **Options Considered:**
  1. Introduce `@openai/agents` alongside or replacing Twenty's agent engine.
  2. Extend Twenty's existing `ai` + `@ai-sdk/openai` + `@DefineTool` / `AgentToolsetService` stack with FLOW personas, domain tools, prompt-injection boundaries, confirmation policies, and audit logging.
- **Decision:** Option 2 (`Accepted`). Avoids duplicating orchestration, permissions, streaming, and confirmation UI; complies with `code-standards.md` Section 6 ("Do not create a second service or abstraction that duplicates an existing capability"). Fully reversible if `@openai/agents`-specific features are needed later.

### ADR-005: FLOW CRM Branding & Native `twenty-ui` / Linaria UI Alignment

- **Context:** `twenty-front` currently ships `"Twenty"` titles/manifests (`index.html`, `manifest.json`, `title-utils.ts`).
- **Decision:** Rebrand user-facing application identity metadata to `FLOW CRM` and implement all new UI surfaces strictly with `twenty-ui` primitives, `@linaria/react`, `themeCssVariables`, and `@lingui/react/macro` per `DESIGN.md` and `docs/ui-rules.md`.

### ADR-006: Native Side Panel In-App Notification Center

- **Context:** Baseline Twenty provides transient toasts (`AppToaster`), email (`twenty-emails`), and browser `web-push`, without a dedicated in-app notification drawer/history UI.
- **Decision:** Add a `notifications` domain module in `packages/twenty-front` wired to `SidePanelPages.Notifications` and a header bell control in `NavigationDrawerHeader`, separating pure notification state/filtering/audit-safe summaries from UI rendering.

---

## 5. Prioritized Implementation Backlog (Phases 3–5)

| Task ID | Title | Phase | Priority | Acceptance Criteria |
| --- | --- | --- | --- | --- |
| `FLOW-001` | Shared AI persona definitions, sensitive-action classifier & audit sanitizer | Phase 5 | P0 | Exported from `twenty-shared/ai`; unit tests pass for classification, validation, and secret/PII redaction. |
| `FLOW-002` | Shared `SidePanelPages.Notifications` route constant | Phase 3E | P1 | Registered in `twenty-shared/types`; no route collisions (`apiPathCollisions.spec.ts` passes). |
| `FLOW-003` | FLOW CRM branding (`index.html`, `manifest.json`, `title-utils.ts`) | Phase 4 | P1 | Browser title & fallback page title reflect `FLOW CRM`; updated `title-utils.test.ts` passes. |
| `FLOW-004` | FLOW In-App Notification Center (`notifications` module + `SidePanelNotificationsPage` + `NotificationBellButton`) | Phase 3E / 4 | P1 | Category filtering, unread counter, mark-read/mark-all-read/dismiss work; built with `twenty-ui` + Linaria + Lingui; unit tests pass. |
| `FLOW-005` | Server-side `generate_sales_summary` & `get_task_followup_summary` `@DefineTool` analytics tools | Phase 5 | P0 | Enforce `authContext` + `workspaceId` + object read access via `FindRecordsService`, validate Zod input, sanitize retrieved text, log redacted audit metadata; Jest specs pass. |
| `FLOW-006` | Prompt-injection boundaries & FLOW persona prompt catalog in `twenty-server` AI module | Phase 5 | P0 | Untrusted-content & confirmation boundaries integrated into `AGENT_RUN_BASE_SYSTEM_PROMPT` & `CHAT_SYSTEM_PROMPTS.BASE`; persona specs unit-tested. |
| `FLOW-007` | FLOW CRM suggested AI prompts (`default-suggested-prompts.ts`) | Phase 5 / 4 | P2 | Surface pipeline summary & overdue follow-up actions via Lingui `msg` macros without breaking existing prompts. |
| `FLOW-008` | Live runtime DB/Redis verification & E2E smoke suite | Phase 2 / 3 / 8 | P0 | Blocked in sandbox until PostgreSQL 16 & Redis are provisioned; tracked cleanly in `docs/progress-trackers.md`. |
