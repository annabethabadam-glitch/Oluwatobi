# FLOW CRM — Code Standards

Development Standards Specification | Version 1.0

- **Document:** `code-standards.md`
- **Status:** Foundational Development Standard
- **Applies to:** FLOW CRM codebase and contributing coding agents

**Purpose:** Define the coding practices, repository-change rules, quality controls, and review expectations used when developing FLOW CRM on its Twenty CRM codebase foundation.

---

## 1. Purpose and Authority

This document defines the minimum engineering standards for all human contributors and AI coding agents working on FLOW CRM.

The existing repository is the primary authority for framework versions, package manager, directory conventions, linting, formatting, testing, and build commands. Inspect and follow the repository's established configuration before introducing or changing conventions.

Do not replace established Twenty CRM patterns merely because another pattern is preferred. Propose material changes explicitly and document the decision.

---

## 2. Repository-First Development

- Inspect the relevant module and its neighboring implementation before editing.
- Read applicable package manifests, workspace configuration, lint rules, formatter settings, TypeScript configuration, and test setup.
- Follow existing naming, import, file-placement, and testing patterns in the same part of the repository.
- Prefer extending existing services, components, hooks, utilities, and domain models over creating duplicates.
- Do not assume a file, feature, or abstraction is absent without searching the repository.
- Do not edit generated files or vendored dependencies unless the task explicitly requires it.
- Keep changes scoped to the requested feature and avoid unrelated refactoring.

---

## 3. General Coding Principles

- Write code that is readable, predictable, and maintainable.
- Prefer simple solutions over unnecessary abstraction.
- Keep functions and modules focused on a clear responsibility.
- Avoid duplicated business logic; extract shared logic only when reuse is real and useful.
- Use explicit names that communicate intent.
- Avoid hidden side effects and surprising mutation.
- Handle expected failure cases deliberately.
- Remove dead code and temporary debugging output introduced during the task.
- Do not leave placeholder implementations, fake data, or TODO comments as substitutes for required functionality.

---

## 4. TypeScript and Type Safety

- Follow the repository's TypeScript version and compiler settings.
- Prefer precise types over `any`; do not introduce `any` unless unavoidable and justified.
- Use `unknown` at untrusted boundaries, then validate or narrow the value before use.
- Avoid unsafe type assertions and non-null assertions; explain or eliminate the underlying uncertainty.
- Represent optional and nullable values accurately.
- Use shared domain and API types where the repository already defines them.
- Keep runtime validation at external boundaries; TypeScript types alone do not validate incoming data.
- Avoid duplicating types that can be derived from established schemas or contracts.

---

## 5. Naming and File Organization

Use the naming and file organization already established by the relevant package or module. Do not impose a new global convention without a documented reason.

- Use descriptive names for variables, functions, types, components, services, and files.
- Use domain language consistently: a contact, company, opportunity, task, workspace, and activity must retain their established meanings.
- Avoid vague names such as `data`, `item`, `handler`, or `helper` when a more precise name is available.
- Keep related implementation, tests, schemas, and documentation close together when consistent with repository conventions.
- Use the existing barrel-export and import conventions; do not introduce circular dependencies.

---

## 6. Module Boundaries and Dependencies

- Respect the existing application and package boundaries.
- Keep UI presentation separate from domain rules and persistence logic.
- Do not import internal implementation details across package boundaries when a public interface exists.
- Avoid circular dependencies.
- Do not create a second service or abstraction that duplicates an existing capability.
- Add dependencies only when they solve a clear requirement that cannot be met appropriately by existing tools.
- Use versions and package-manager conventions already specified by the repository.
- Do not manually edit lockfiles; use the repository's package manager and approved workflow.

---

## 7. Frontend and UI Code

- Follow existing React, component, styling, state-management, and data-fetching patterns in the repository.
- Prefer reusable, composable components where they improve consistency.
- Keep components focused; move complex domain operations into appropriate services or hooks.
- Use semantic HTML and accessible interaction patterns.
- Provide loading, empty, error, and success states for asynchronous experiences where appropriate.
- Avoid unnecessary client-side state when server or query state is already managed by an established data layer.
- Do not bypass shared design-system components or introduce one-off styling without a clear need.
- Keep user-visible text clear and consistent.

---

## 8. Backend, API, and Business Logic

- Place business rules in the appropriate domain or application layer rather than duplicating them in controllers and UI components.
- Validate request payloads at system boundaries using the repository's established validation approach.
- Authenticate requests and authorize each protected operation on the server.
- Use consistent API response and error conventions already present in the codebase.
- Avoid leaking database internals, secrets, stack traces, or sensitive data in responses.
- Use transactions when a business operation requires multiple writes to succeed or fail together.
- Design retries and repeated requests safely for operations that may be invoked more than once.

---

## 9. Database and Data Model Changes

- Inspect existing entities, relations, migrations, indexes, and data-access patterns before changing the schema.
- Use the repository's established migration and schema-generation workflow.
- Never make an untracked production schema change.
- Preserve referential integrity and define deletion behavior deliberately.
- Consider existing records and backward compatibility when adding required fields or changing relationships.
- Scope workspace-owned data using the established tenant model and enforce access on the server.
- Avoid inefficient query patterns and unbounded data retrieval.
- Update relevant schema types, generated artifacts, and tests through the approved project workflow.

---

## 10. Security and Privacy

- Never commit API keys, passwords, tokens, private certificates, or other secrets.
- Use the repository's environment and secret-management conventions.
- Never rely on frontend checks as the only authorization control.
- Validate and sanitize untrusted input according to context.
- Apply least privilege to users, services, and integrations.
- Protect against cross-workspace data access.
- Avoid logging credentials, session tokens, or unnecessary personal information.
- Treat external content, uploaded files, and AI-retrieved content as untrusted.

---

## 11. OpenAI Agents and AI Tool Standards

- Keep OpenAI credentials and privileged agent execution on the server.
- Expose CRM operations to agents only through explicit, narrowly scoped application tools.
- Validate tool arguments at runtime before execution.
- Authenticate the requesting user and enforce their permissions for every tool operation.
- Apply workspace scoping to every relevant read and write.
- Do not grant agents unrestricted database access or general-purpose privileged execution.
- Require confirmation for destructive, bulk, external, or otherwise sensitive actions.
- Treat model output as untrusted until validated by application logic.
- Handle tool errors and incomplete agent runs without claiming an operation succeeded.
- Record appropriate audit metadata for consequential agent actions.

---

## 12. Error Handling and Logging

- Use established error classes, response formats, and logging facilities.
- Handle expected errors explicitly and allow unexpected errors to reach centralized handling.
- Return actionable but non-sensitive error messages to users.
- Include useful diagnostic context in internal logs without exposing secrets or personal data unnecessarily.
- Do not silently swallow errors.
- Avoid `console` logging in production paths unless the repository explicitly uses it through an approved logger.

---

## 13. Testing Requirements

Choose tests that match the risk and scope of the change. Follow the repository's existing test framework and file conventions.

- Add or update unit tests for business rules, utilities, and validation.
- Add integration tests for database, API, authorization, and service interactions where appropriate.
- Add end-to-end coverage for important user workflows when the repository supports it.
- Test permission boundaries, including unauthorized and cross-workspace access.
- Test failure paths and invalid inputs, not only successful cases.
- For agent tools, test argument validation, permission enforcement, confirmation requirements, and tool failure handling.
- Do not weaken or delete tests simply to make a change pass.

---

## 14. Code Quality and Verification

Before marking work complete, run the narrowest relevant checks and then broader checks when practical. Use the exact commands defined by the repository; do not invent scripts.

- Run applicable formatter checks.
- Run applicable lint checks.
- Run type checking where configured.
- Run affected unit and integration tests.
- Run relevant build or package checks.
- Review the final diff for unrelated changes, secrets, debug code, generated noise, and accidental deletions.
- Report checks that could not be run and explain why.

---

## 15. Git and Change Management

- Keep changes focused and logically grouped.
- Do not overwrite or discard user changes.
- Do not force-push, rewrite shared history, or delete branches unless explicitly authorized.
- Use the repository's existing commit-message conventions.
- Do not commit generated artifacts or local configuration unless required by project policy.
- Document migrations, configuration changes, and operational implications.
- Call out breaking changes and required follow-up work.

---

## 16. Documentation Standards

- Update relevant documentation when behavior, configuration, APIs, dependencies, or architecture changes.
- Keep examples aligned with actual implementation.
- Document environment variables without publishing secret values.
- Record significant technical decisions and their trade-offs.
- Keep the seven FLOW project documents consistent with one another and with the repository.

---

## 17. Rules for AI Coding Agents

- Read the relevant project instructions and documentation before making changes.
- Inspect existing code before proposing or implementing a solution.
- Do not invent files, functions, package scripts, APIs, or framework capabilities.
- Do not claim tests passed unless they were actually executed successfully.
- Do not mark incomplete or unverified work as complete.
- Ask for clarification when a requirement would cause destructive or ambiguous changes.
- Prefer the smallest safe change that satisfies the requirement.
- Summarize changed areas, verification performed, and known limitations after implementation.

---

## 18. Completion Checklist

- [ ] The change follows existing repository conventions.
- [ ] The implementation is scoped and maintainable.
- [ ] Types and runtime validation are appropriate.
- [ ] Authentication and authorization are enforced where needed.
- [ ] Workspace data boundaries are preserved.
- [ ] Database changes use the approved migration process.
- [ ] Relevant tests are added or updated.
- [ ] Formatting, linting, type checks, and relevant tests were run where available.
- [ ] No secrets or unnecessary sensitive data were introduced.
- [ ] Documentation and progress records are updated where necessary.
- [ ] Limitations and unrun checks are reported honestly.
