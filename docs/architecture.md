# FLOW CRM — System Architecture

Foundational Architecture Specification | Version 1.0

- **Document:** `architecture.md`
- **Status:** Foundational Architecture Specification
- **Version:** 1.0

**Purpose:** Define the system architecture, technical boundaries, application components, data flow, integrations, and architectural principles of FLOW CRM.

---

## 1. Architecture Overview

### 1.1 Purpose

This document defines the overall technical architecture of the FLOW CRM platform. FLOW is designed as a modern, modular, scalable customer relationship management system, using Twenty CRM as an architectural and functional reference. OpenAI Agents will be integrated to assist with information retrieval, approved CRM operations, business analysis, and workflow automation.

#### Core objectives

- Modularity and maintainability
- Clear separation of responsibilities
- Reusable application components
- Secure data access and authorization
- Consistent user experience
- Reliable database operations
- Extensible integrations
- AI-assisted business automation
- Scalable application infrastructure

### 1.2 Architectural Principles

- **Modular architecture:** organize functionality into independent, clearly defined modules.
- **Single source of truth:** avoid unnecessary duplication of business logic, application state, or data definitions.
- **Separation of concerns:** keep presentation, business logic, data access, and integrations appropriately separated.
- **Type safety:** use explicit types and validated data contracts wherever supported.
- **Security by design:** enforce authentication, authorization, input validation, and tenant isolation where applicable.
- **Reusable components:** build shared UI components and utilities.
- **API consistency:** maintain predictable request, response, and error-handling conventions.
- **AI guardrails:** agents operate through explicitly authorized tools and permissions.
- **Incremental development:** implement and validate features in manageable stages.
- **Backward compatibility:** avoid breaking existing functionality when introducing changes.

---

## 2. High-Level System Architecture

### 2.1 Architectural Layers

- **Presentation Layer:** Responsible for the user interface: dashboard, navigation, CRM record views, contacts, companies, opportunities, tasks, search, settings, notifications, and the AI assistant. It must not contain unrestricted database access or privileged business logic.
- **Application Layer:** Coordinates business operations, request handling, workflows, validation, permission checks, CRM operations, agent tool execution, and external service coordination.
- **Domain Layer:** Contains core CRM entities and business rules, including contacts, companies, opportunities, sales pipelines, tasks, activities, relationships, and workflow rules.
- **Data Access Layer:** Handles database queries, record creation and updates, relationship management, transactions, migrations, data integrity, and query optimization.
- **Integration Layer:** Connects to OpenAI, email providers, calendar services, file storage, webhooks, and third-party applications through defined interfaces and secure credentials.

---

## 3. Core CRM Modules

### 3.1 Authentication and User Management

- User registration and login
- Session management
- Password management
- User profiles
- Organization membership
- Role-based access control
- Permission management
- Server-side authorization and protected routes

### 3.2 Workspace and Organization Management

- Workspace creation and settings
- Workspace membership and invitations
- Role assignments
- Workspace preferences
- Workspace-level configuration
- Explicit tenant boundaries where multiple organizations are supported

### 3.3 Contacts Management

- Create, edit, archive, and search contacts
- Filter and sort records
- Associate contacts with companies and opportunities
- Maintain contact activity history
- Suggested attributes: ID, first name, last name, email, phone, job title, company relationship, owner, status, created date, and updated date

### 3.4 Companies Management

- Create and manage organizations
- Store company information
- Associate contacts and opportunities
- Track ownership and communication history
- Suggested attributes: ID, company name, domain, industry, website, phone, address, owner, created date, and updated date

### 3.5 Opportunities and Sales Pipeline

- Create opportunities and assign owners
- Manage pipeline stages
- Track deal values and expected closing dates
- Monitor opportunity status
- Associate opportunities with contacts and companies
- Validate stage transitions and preserve history where required

### 3.6 Tasks and Activities

- Create and assign tasks
- Set deadlines and track status
- Associate activities with CRM records
- Record completed activities
- Activity types may include calls, meetings, emails, notes, tasks, and follow-ups

### 3.7 Search and Filtering

- Global and module-specific search
- Filtering, sorting, and pagination
- Saved views where supported
- Respect workspace boundaries and user permissions

### 3.8 Notifications

- Task reminders
- Assignment notifications
- Opportunity updates
- Workflow notifications
- AI action confirmations
- System notifications

---

## 4. OpenAI Agents Architecture

### 4.1 Purpose

OpenAI Agents provide an intelligent interaction layer between users and CRM functionality. Agents assist with information retrieval, record management, business analysis, and approved automation. The AI layer must not bypass authentication, authorization, validation, or business rules.

### 4.2 Logical Agent Responsibilities

- **CRM Assistant Agent:** Answer questions about CRM records, retrieve contact and company information, summarize customer histories, find opportunities, and explain pipeline activity.
- **Contact Management Agent:** Search contacts, retrieve details, prepare updates, and execute authorized contact operations.
- **Sales Assistant Agent:** Summarize opportunities, analyze pipeline information, identify overdue follow-ups, prepare reports, and suggest next actions.
- **Task Management Agent:** Retrieve outstanding tasks, prepare task creation requests, update authorized task records, and summarize completion.
- **Workflow Agent:** Coordinate approved multi-step workflows, invoke authorized tools, track execution results, and request confirmation for sensitive operations.

### 4.3 Agent Tool Architecture

Agents interact with the CRM through controlled application tools. Example tool names include `search_contacts`, `get_contact`, `create_contact`, `update_contact`, `search_companies`, `get_company`, `search_opportunities`, `get_opportunity`, `create_task`, `update_task`, `get_activity_history`, and `generate_sales_summary`.

#### Tool execution requirements

- Validate tool input
- Authenticate the requesting user
- Verify authorization
- Enforce workspace boundaries
- Execute the relevant business operation
- Return structured output
- Handle errors safely
- Record relevant audit information
- Never provide agents with unrestricted database credentials or unrestricted direct database access

### 4.4 Agent Execution Flow

- User submits a request.
- The application authenticates the user.
- The request is forwarded to the agent orchestration service.
- The agent interprets the request and selects an available tool when necessary.
- The application validates tool arguments.
- Authorization and business rules are checked.
- The operation is executed.
- The result is returned to the agent.
- The agent generates a user-facing response.

#### Sensitive operations

Require explicit confirmation before actions such as permanent deletion, bulk modifications, sending external communications, changing workspace permissions, or other irreversible business operations.

### 4.5 AI Security Requirements

- Keep OpenAI credentials on the server; never expose API keys to the frontend.
- Validate every tool invocation.
- Enforce user-level authorization and tenant isolation.
- Restrict tools to intended capabilities.
- Protect against prompt injection.
- Treat retrieved CRM content as untrusted input.
- Prevent unauthorized actions.
- Log relevant agent operations.
- Apply rate limits and usage controls.

### 4.6 Agent Context and Memory

Agent context may include the authenticated user, current workspace, relevant CRM records, current conversation, authorized operations, and previous tool results. Do not automatically expose all CRM records or conversations. Retrieve only information needed for the request.

---

## 5. Data Architecture

### 5.1 Database Design

Use a structured relational data model where supported by the selected database. Core entities should include users, workspaces, workspace memberships, roles, permissions, contacts, companies, opportunities, pipeline stages, tasks, activities, notes, notifications, and audit logs.

### 5.2 Entity Relationships

- A workspace has multiple members.
- A user may belong to multiple workspaces.
- A workspace contains contacts and companies.
- A company can have multiple contacts and opportunities.
- An opportunity can be associated with multiple relevant contacts if required.
- A user can own multiple contacts and opportunities.
- A task can be assigned to a user.
- An activity can be associated with relevant CRM records.
- All relationships must be explicitly defined in the database schema.

### 5.3 Data Integrity

- Primary keys and foreign keys
- Unique constraints where appropriate
- Required fields and valid data types
- Referential integrity
- Appropriate indexes
- Transactional consistency
- Explicit deletion behavior for each relationship

### 5.4 Multi-Tenancy

For multi-workspace deployments, every workspace-owned record must be scoped to its owning workspace. Enforce workspace identification, server-side authorization, query-level filtering, cross-workspace protection, and database-level isolation where supported. Frontend filtering alone is not sufficient.

---

## 6. API and Communication Architecture

### 6.1 API Responsibilities

- Authentication and authorization
- CRUD operations
- Search, filtering, and pagination
- Relationship queries
- Workflow execution
- Agent tool operations

### 6.2 API Standards

- Predictable endpoint naming
- Structured request validation
- Consistent response formats
- Standard HTTP status codes
- Centralized error handling
- Authentication on protected routes
- Authorization on privileged operations
- Input sanitization
- Appropriate rate limiting

### 6.3 Error Handling

Distinguish authentication, authorization, validation, resource-not-found, database, external integration, agent execution, and unexpected system errors. Never expose sensitive internal details to end users.

---

## 7. Frontend Architecture

### 7.1 Suggested Application Structure

```text
src/
├── app/
├── components/
│   ├── ui/
│   ├── layout/
│   └── shared/
├── features/
│   ├── contacts/
│   ├── companies/
│   ├── opportunities/
│   ├── tasks/
│   ├── activities/
│   ├── settings/
│   └── ai-assistant/
├── hooks/
├── services/
├── lib/
├── types/
├── constants/
└── styles/
```

#### Implementation note

This is a proposed logical structure. Adapt it to the existing framework and repository conventions rather than creating duplicate structures.

### 7.2 UI Component Principles

- Reuse existing components.
- Maintain consistent spacing and typography.
- Use predictable interaction patterns.
- Support responsive layouts and accessibility.
- Provide loading, empty, error, and success states.

### 7.3 State Management

Separate authentication state, workspace state, UI state, server data state, form state, and agent conversation state. Avoid unnecessary duplication of server data in global client-side state.

---

## 8. Security Architecture

### Authentication

- Secure login
- Session validation
- Protected routes
- Secure credential handling

### Authorization

- Role-based access control
- Resource-level permission checks
- Workspace-level restrictions
- Server-side authorization

### Data Protection

- HTTPS
- Protected API credentials
- Safe database access
- Input validation
- Output sanitization
- Secure file handling

### Auditability

Record important operations such as record creation, updates and deletion, permission changes, workspace membership changes, and sensitive agent operations. Audit records should identify actor, action, target resource, timestamp, and relevant execution metadata.

---

## 9. External Integrations

### Potential integrations

- OpenAI Agents SDK
- Email services
- Calendar services
- Cloud file storage
- Webhook providers
- Third-party applications

### Integration requirements

- Centralized configuration
- Environment-based credentials
- Input and output validation
- Timeout handling
- Safe retry policies
- Error logging
- Rate-limit awareness
- Secure authentication

### Boundary

External integrations must not introduce unnecessary dependencies into the core CRM domain.

---

## 10. Background Processing and Automation

### Potential asynchronous operations

- Bulk imports and exports
- Email delivery
- Notification delivery
- Scheduled reminders
- Background workflow execution
- Long-running agent tasks

### Requirements

Use background processing for long-running operations where appropriate. Jobs should support execution tracking, failure handling, retries, and idempotency.

---

## 11. Performance and Scalability

### Performance considerations

- Database indexing
- Query optimization
- Pagination
- Lazy loading
- Component reuse
- Caching where appropriate
- Efficient API responses
- Background processing
- Rate limiting
- Monitoring

### Principle

Avoid retrieving entire CRM datasets when only a limited result set is required. Base optimization on measurable bottlenecks rather than premature complexity.

---

## 12. Testing Architecture

### Unit Testing

Test business logic, utility functions, validation, permission rules, and data transformation.

### Integration Testing

Test database operations, API endpoints, authentication, authorization, agent tool execution, and external integrations.

### End-to-End Testing

Test complete workflows such as login, contact creation, company association, opportunity creation, task assignment, and agent-assisted CRM operations.

### AI Agent Testing

- Tool selection
- Argument validation
- Authorization enforcement
- Incorrect tool calls
- Prompt injection resistance
- Confirmation requirements
- Failure recovery
- Output accuracy

---

## 13. Observability and Monitoring

### Monitor

- Application errors
- API response times
- Database performance
- Background job failures
- Authentication failures
- Agent execution errors
- Tool invocation frequency
- External API failures

### Logging requirements

Logs must not expose passwords, API keys, session tokens, or unnecessary personal information.

---

## 14. Architectural Constraints for Development Agents

- Read project documentation before making architectural changes.
- Inspect the existing implementation before creating new modules.
- Never assume a feature does not exist without checking the codebase.
- Reuse existing components, utilities, and services whenever appropriate.
- Do not introduce unnecessary dependencies.
- Do not duplicate business logic.
- Do not bypass authentication or authorization.
- Do not expose secrets in frontend code.
- Do not modify database schemas without considering migrations and existing data.
- Do not break existing functionality to implement new features.
- Follow established code standards and UI rules.
- Update documentation when architectural decisions change.
- Update progress tracking after implementation work.
- Test affected functionality before marking work complete.

---

## 15. Architecture Decision Management

### Required decision record fields

- Decision title
- Context
- Problem being addressed
- Options considered
- Selected approach
- Reason for selection
- Trade-offs
- Implementation consequences

### Rule

Do not silently introduce major architectural changes. Document significant decisions and their consequences.

---

## 16. Architecture Verification Checklist

- [ ] Application layers are clearly separated.
- [ ] CRM modules have defined responsibilities.
- [ ] Database entities and relationships are documented.
- [ ] Workspace isolation is enforced where applicable.
- [ ] Authentication is implemented.
- [ ] Authorization is enforced server-side.
- [ ] API conventions are established.
- [ ] Frontend architecture is documented.
- [ ] Shared components are reusable.
- [ ] OpenAI integration uses controlled server-side tools.
- [ ] Agent permissions are enforced.
- [ ] Sensitive operations require appropriate confirmation.
- [ ] Errors are handled consistently.
- [ ] Testing standards are established.
- [ ] Monitoring and logging are available.
- [ ] Development agents follow architectural constraints.

---

## 17. Architecture Maintenance

- Inspect the affected implementation when a major architectural decision changes.
- Identify dependent modules.
- Update the architecture documentation.
- Review related documentation for inconsistencies.
- Update the build plan if implementation tasks change.
- Update progress tracking.

#### Final principle

This document describes the intended and verified system architecture. It must never be treated as proof that a feature has already been implemented.
