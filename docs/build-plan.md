# FLOW CRM — Build Plan & Implementation Roadmap

Development Execution Specification | Version 1.0

- **Document:** `build-plan.md`
- **Status:** Proposed Implementation Roadmap
- **Planning basis:** Existing Twenty CRM codebase foundation

**Purpose:** Define a controlled, dependency-aware implementation sequence for developing FLOW CRM on its existing Twenty CRM codebase, including discovery, core product work, OpenAI integration, verification, and release readiness.

---

## 1. Purpose and Planning Principles

This build plan organizes FLOW CRM development into phases that can be inspected, implemented, tested, and reviewed. It is a proposed roadmap, not a claim that any listed feature is already complete.

- **Repository-first:** inspect the existing Twenty-based implementation before planning replacement work.
- **Incremental delivery:** make small, testable changes rather than broad rewrites.
- **Dependency-aware:** complete prerequisites before dependent features.
- **Preservation:** retain existing working functionality unless a change is explicitly approved.
- **Security-first:** design authorization, workspace isolation, and auditability into every relevant operation.
- **Evidence-based progress:** mark tasks complete only after implementation and verification.
- **Documentation alignment:** keep all FLOW Markdown documents consistent with the codebase.

---

## 2. Delivery Model

Work should move through a repeatable task lifecycle:

- **Backlog:** work is identified but not yet prepared.
- **Ready:** requirements, dependencies, and acceptance criteria are clear.
- **In progress:** implementation has started.
- **In review:** implementation is awaiting code or product review.
- **Verification:** relevant tests and checks are being run.
- **Done:** acceptance criteria are met and evidence is recorded.
- **Blocked:** work cannot proceed because a dependency, decision, or issue is unresolved.

A task must not be marked Done solely because code was written. Completion requires appropriate verification.

---

## 3. Phase 0 — Repository Discovery and Baseline

### Objective

Establish an accurate understanding of the existing Twenty-based repository before changing its architecture or behavior.

- Inspect repository structure, branches, and existing local changes.
- Identify applications, packages, workspace boundaries, and build tooling.
- Inspect package manifests and lockfiles to verify the technology stack and dependency versions.
- Map existing CRM modules and distinguish implemented, partial, and absent functionality.
- Inspect database schema, migrations, data access, and workspace/tenant model.
- Inspect authentication, roles, permissions, and authorization enforcement.
- Identify UI design-system packages, shared components, and styling conventions.
- Inspect API patterns, background jobs, event systems, and integrations.
- Identify existing tests, linting, type checks, and build commands.
- Record baseline issues and risks without making unrelated changes.

**Phase exit criteria:** Deliverables: repository map, verified technology inventory, module capability inventory, baseline quality report, and documented open questions.

---

## 4. Phase 1 — Product Definition and Architecture Alignment

### Objective

Translate the FLOW product vision into specific, testable requirements that fit the existing codebase.

- Confirm target users and initial product scope.
- Separate existing Twenty capabilities from FLOW-specific changes.
- Define MVP workflows and explicit exclusions.
- Confirm workspace and permission requirements.
- Map core entities and relationships to the existing data model.
- Define the intended OpenAI agent use cases and action boundaries.
- Record architectural decisions and their trade-offs.
- Resolve conflicts between the product overview and actual implementation.

**Phase exit criteria:** Deliverables: approved MVP scope, architecture decisions, prioritized feature backlog, and acceptance criteria.

---

## 5. Phase 2 — Foundation and Quality Controls

### Objective

Establish reliable development practices and protect existing functionality before expanding the product.

- Confirm local development and environment configuration.
- Verify existing build, lint, format, type-check, and test workflows.
- Resolve critical baseline defects that block development.
- Confirm safe database migration and rollback practices.
- Confirm server-side authorization and workspace data boundaries.
- Establish error handling, logging, and audit conventions.
- Confirm shared UI components and design tokens.
- Add or strengthen regression tests around critical existing workflows.

**Phase exit criteria:** Deliverables: reproducible development workflow, verified quality checks, documented security boundaries, and baseline regression coverage.

---

## 6. Phase 3 — Core CRM Experience

### Objective

Deliver a coherent end-to-end CRM experience by extending existing modules rather than duplicating them.

### 3A. Workspace, users, and permissions

- Verify workspace creation and membership behavior.
- Verify invitation and role assignment workflows.
- Test server-side permission enforcement and tenant isolation.

### 3B. Contacts and companies

- Verify create, read, update, archive, and delete behavior as applicable.
- Verify search, filtering, sorting, and pagination.
- Verify contact-company relationships and activity history.

### 3C. Opportunities and pipelines

- Verify opportunity ownership and related records.
- Verify stage management and valid transitions.
- Verify deal value, expected close date, and pipeline summaries.

### 3D. Tasks and activities

- Verify task creation, assignment, due dates, and status.
- Verify activity history and record associations.
- Verify overdue and upcoming task views.

### 3E. Dashboard and notifications

- Define dashboard metrics from reliable data sources.
- Verify recent activity and task summaries.
- Verify notification triggers, delivery, and user preferences where supported.

**Phase exit criteria:** Deliverables: tested MVP CRM workflows with clear acceptance evidence for each module.

---

## 7. Phase 4 — UI Consistency and Responsive Experience

### Objective

Make the product experience coherent across existing and FLOW-specific screens.

- Audit shared components against `ui-rules.md`.
- Reuse established design tokens and theme behavior.
- Standardize page headers, actions, forms, tables, and empty states where needed.
- Verify loading, error, success, and disabled states.
- Test keyboard navigation, focus behavior, and accessible labels.
- Verify responsive behavior at supported breakpoints.
- Avoid broad visual rewrites that do not support an agreed product requirement.

**Phase exit criteria:** Deliverables: reviewed UI consistency improvements, responsive checks, and accessibility findings.

---

## 8. Phase 5 — OpenAI Agents Integration

### Objective

Introduce AI-assisted CRM workflows through controlled server-side tools without bypassing application security or business logic.

### 5A. Use-case definition

- Prioritize a small number of high-value user workflows.
- Define what the agent may read, propose, and execute.
- Define confirmation requirements and prohibited actions.
- Define success, failure, and escalation behavior.

### 5B. Technical integration

- Verify and select the appropriate OpenAI SDK and supported API.
- Keep credentials and agent execution on the server.
- Define agent instructions, tool schemas, and structured outputs.
- Connect tools to existing application services.
- Validate tool arguments and enforce user permissions on every invocation.
- Scope reads and writes to the active workspace.
- Implement timeouts, retries where safe, cancellation, and error handling.
- Record audit events for consequential actions.

### 5C. Initial agent workflows

- Natural-language CRM search.
- Contact and company summaries.
- Opportunity and pipeline summaries.
- Task lookup and follow-up preparation.
- User-confirmed task creation or record updates where authorized.

### 5D. Evaluation and safeguards

- Test incorrect and malformed tool arguments.
- Test unauthorized and cross-workspace requests.
- Test prompt-injection attempts in retrieved content.
- Test duplicate calls and partial failures.
- Test confirmation gates for sensitive operations.
- Measure output quality and tool execution reliability.

**Phase exit criteria:** Deliverables: secure agent integration, documented tools, evaluation cases, audit coverage, and user-facing failure handling.

---

## 9. Phase 6 — Integrations and Automation

### Objective

Add external integrations only when their value, security model, and operational requirements are clear.

- Prioritize email, calendar, file storage, or webhook integrations based on validated user needs.
- Document provider credentials and scopes.
- Verify webhook signatures and request authenticity.
- Define rate limits, retries, idempotency, and failure recovery.
- Use background processing for long-running or retryable work.
- Provide user-visible status for asynchronous operations.

**Phase exit criteria:** Deliverables: integration specifications, secure configuration, tested provider workflows, and operational runbooks.

---

## 10. Phase 7 — Reporting, Performance, and Scale

### Objective

Improve insight and system efficiency based on real usage patterns and measured bottlenecks.

- Define trusted metric definitions and data ownership.
- Implement prioritized reports and dashboards.
- Review slow queries and add indexes based on evidence.
- Verify pagination and large-record behavior.
- Review caching and background processing needs.
- Measure API latency and critical workflow performance.
- Review rate limits and resource usage.

**Phase exit criteria:** Deliverables: validated reports, performance findings, and prioritized optimization work.

---

## 11. Phase 8 — Release Readiness

### Objective

Verify that the release is secure, stable, supportable, and consistent with the documented product scope.

- Run relevant unit, integration, and end-to-end tests.
- Run type checks, linting, formatting checks, and production builds.
- Review authentication, authorization, and workspace isolation.
- Review secrets handling, logging, and data exposure.
- Verify migrations and backup/restore procedures.
- Test critical user workflows and failure recovery.
- Review accessibility and responsive behavior.
- Verify AI tool permissions, confirmations, and audit logs.
- Document known limitations, rollback approach, and release notes.

**Phase exit criteria:** Deliverables: release checklist, test evidence, known-issues list, and release approval.

---

## 12. Priority and Dependency Guidance

Prioritize tasks using impact, risk, dependency, and implementation effort. Security and data-integrity prerequisites take precedence over convenience features.

- **P0 — Critical:** security, data loss, broken core workflows, blocking build or migration defects.
- **P1 — High:** required MVP workflows, permissions, reliability, and core AI safety.
- **P2 — Medium:** usability improvements, reporting, and high-value integrations.
- **P3 — Later:** optional enhancements, advanced automation, and lower-priority integrations.

Do not assign calendar dates or delivery estimates until scope, owners, dependencies, and capacity have been reviewed.

---

## 13. Definition of Ready

- The user or business problem is clear.
- Scope and non-goals are documented.
- Dependencies and affected modules are identified.
- Acceptance criteria are testable.
- Security and permission impact is understood.
- Design or API requirements are available where needed.
- The task can be implemented without unresolved critical ambiguity.

---

## 14. Definition of Done

- Acceptance criteria are met.
- Implementation follows architecture and code standards.
- Authorization and workspace boundaries are verified where relevant.
- Relevant tests are added or updated and executed.
- Applicable lint, type, and build checks pass or exceptions are documented.
- UI rules and accessibility requirements are met where relevant.
- Documentation and progress tracking are updated.
- No known critical regression is introduced.
- Review findings are resolved or explicitly recorded.

---

## 15. Risks and Mitigations

- **Unverified assumptions about the fork:** inspect actual implementation before planning rewrites.
- **Scope expansion:** maintain a prioritized MVP and defer non-essential features.
- **Regression risk:** add targeted tests and keep changes incremental.
- **Tenant data leakage:** enforce server-side workspace scoping and test cross-workspace access.
- **Unsafe AI actions:** restrict tools, validate inputs, require confirmation, and audit operations.
- **Dependency drift:** verify package versions and document changes.
- **Operational failures:** use structured logging, monitoring, safe retries, and recovery procedures.

---

## 16. Progress and Change Control

Track each implementation task in `progress-trackers.md`. Record its status, priority, owner if known, dependencies, acceptance criteria, verification evidence, and blockers.

When scope or architecture changes, update this build plan and the affected project documents. Keep the roadmap aligned with what the repository actually contains.

This roadmap is a proposed sequence. Phase completion must be based on verified implementation, not the passage of time or document creation.
