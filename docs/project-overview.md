# FLOW CRM — Project Overview

Foundational Project Specification | Version 1.0

- **Document:** `project-overview.md`
- **Status:** Foundational Project Specification
- **Product:** FLOW CRM

**Purpose:** Establish the product vision, purpose, target users, core features, technical direction, functional requirements, and project scope of FLOW CRM.

---

## 1. Project Introduction

FLOW is a modern Customer Relationship Management (CRM) platform designed to help businesses organize customer information, manage relationships, track sales activities, coordinate teams, and automate business workflows.

The platform uses Twenty CRM as its primary architectural and functional reference while establishing its own product identity, functionality, and development direction.

FLOW aims to provide a clean, intuitive, efficient, and extensible CRM experience supported by intelligent automation through OpenAI Agents.

---

## 2. Product Vision

The vision of FLOW is to create an intelligent, flexible, and user-friendly CRM platform that connects customer management, sales operations, business workflows, and AI-assisted productivity in one environment.

- Manage customer relationships efficiently.
- Organize contacts and companies.
- Track sales opportunities.
- Manage tasks and activities.
- Collaborate with team members.
- Automate repetitive operations.
- Retrieve business information quickly.
- Use AI assistance to improve productivity.

---

## 3. Product Objectives

- Build a reliable CRM platform with a modular architecture.
- Provide an intuitive interface for managing business relationships.
- Centralize customer and company information.
- Improve sales pipeline visibility.
- Simplify task and activity management.
- Support collaborative workspace operations.
- Integrate OpenAI Agents for intelligent assistance.
- Maintain strong security and permission controls.
- Support future integrations and feature expansion.
- Deliver a consistent and responsive user experience.

---

## 4. Reference Product

### Twenty CRM

Reference: `https://github.com/twentyhq/twenty`

Twenty CRM serves as the primary reference for understanding CRM architecture, application organization, database structures, contact and company management, opportunities and sales pipelines, workspace management, user permissions, reusable UI components, API implementation, and development conventions.

FLOW should study and reuse appropriate patterns from its existing Twenty-based codebase. Do not unnecessarily recreate functionality that already exists. All modifications must respect the existing architecture and preserve working functionality.

---

## 5. Target Users

- Freelancers.
- Small businesses.
- Growing companies.
- Sales professionals.
- Business development teams.
- Customer relationship managers.
- Marketing teams.
- Administrative teams.
- Organizations managing multiple customer relationships.

The interface should accommodate both individual users and collaborative teams.

---

## 6. Core Product Modules

### 6.1 Dashboard

- Business activity overview.
- Contact and company statistics.
- Opportunity summaries.
- Task summaries.
- Upcoming activities.
- Recent updates.
- Relevant notifications.

### 6.2 Contacts

- Create, edit, view, delete, or archive contacts.
- Search and filter contacts.
- Associate contacts with companies and opportunities.
- View contact activity history.

### 6.3 Companies

- Create and edit company information.
- View company profiles.
- Associate contacts and opportunities.
- Track related opportunities.
- Search and filter companies.
- View company activity history.

### 6.4 Opportunities

- Create opportunities and assign owners.
- Track deal values and expected closing dates.
- Manage pipeline stages.
- Monitor opportunity progress.
- Associate opportunities with contacts and companies.

### 6.5 Tasks

- Create and assign tasks.
- Set due dates and update status.
- Track overdue tasks.
- Associate tasks with CRM records.
- View completed tasks.

### 6.6 Activities

Maintain a history of interactions and business activities. Potential types include calls, meetings, emails, notes, follow-ups, and tasks. Activities should be associated with relevant CRM records.

### 6.7 Workspace Management

- Workspace settings.
- User invitations and membership.
- Role assignments.
- Permission management.
- Workspace preferences.

### 6.8 AI Assistant

- Search CRM information using natural language.
- Summarize customer records.
- Retrieve company information.
- Summarize sales opportunities.
- Identify overdue follow-ups.
- Prepare task creation requests.
- Assist with CRM record management.
- Execute approved CRM operations through controlled tools.

AI functionality must respect the permissions of the authenticated user.

---

## 7. OpenAI Agents Integration

OpenAI Agents will provide the intelligent automation layer of FLOW. The integration should support controlled access to CRM functionality through application-defined tools.

Potential capabilities include CRM record retrieval, contact management, company information retrieval, opportunity analysis, task management, activity summaries, and workflow coordination.

Agents must not bypass the application's business logic, authentication, authorization, or database access controls. Sensitive operations must require appropriate user confirmation.

---

## 8. Product Experience and Design Direction

FLOW should provide a modern, professional, clean, and intuitive interface.

- Simple navigation.
- Clear information hierarchy.
- Consistent spacing.
- Readable typography.
- Reusable components.
- Responsive layouts.
- Accessible interactions.
- Efficient record management.
- Minimal unnecessary visual clutter.

The interface should maintain consistency across all CRM modules. Refer to `ui-rules.md` for detailed visual and interaction requirements.

---

## 9. Technical Direction

FLOW is based on the Twenty CRM source-code foundation. The actual technology stack and implementation conventions must be verified against the repository.

The project should preserve the existing framework, build system, database architecture, and application conventions unless a documented architectural decision justifies a change.

OpenAI integration should use secure server-side services and controlled application tools. Refer to `architecture.md` and `library-docs.md` for detailed technical specifications.

---

## 10. Functional Requirements

- User authentication.
- Workspace management.
- Contact management.
- Company management.
- Opportunity management.
- Task management.
- Activity tracking.
- Search and filtering.
- Record relationships.
- User permissions.
- Notifications.
- AI-assisted CRM operations.
- Secure data management.

Each feature must be implemented using the existing application architecture wherever possible.

---

## 11. Non-Functional Requirements

### Performance

- Efficient database queries.
- Optimized API responses.
- Pagination for large datasets.
- Responsive user interactions.

### Security

- Secure authentication.
- Server-side authorization.
- Workspace data isolation.
- Protected API credentials.
- Validated inputs.
- Controlled AI tool execution.

### Reliability

- Consistent error handling.
- Data integrity.
- Safe database operations.
- Appropriate failure recovery.

### Maintainability

- Modular code organization.
- Reusable components.
- Consistent coding standards.
- Documented architectural decisions.

### Scalability

- Support increasing data volumes.
- Support growing user activity.
- Allow additional CRM modules.
- Support future integrations.

---

## 12. Project Scope

### Initial Scope

- Dashboard.
- Contacts.
- Companies.
- Opportunities.
- Tasks.
- Activities.
- Workspace management.
- Authentication and permissions.
- AI assistant integration.

### Future Expansion

- Advanced workflow automation.
- Email integration.
- Calendar integration.
- Advanced reporting.
- Custom CRM fields.
- Custom record views.
- Import and export.
- Advanced AI workflows.
- Third-party integrations.

Future capabilities must be evaluated against product priorities before implementation.

---

## 13. Development Principles

- Inspect existing functionality before implementing new features.
- Reuse existing Twenty CRM functionality where appropriate.
- Avoid unnecessary architectural changes.
- Preserve existing working functionality.
- Follow `architecture.md`.
- Follow `code-standards.md`.
- Follow `ui-rules.md`.
- Document new dependencies in `library-docs.md`.
- Follow implementation priorities in `build-plan.md`.
- Update `progress-trackers.md` after implementation work.
- Test all affected functionality.
- Never mark incomplete functionality as completed.

---

## 14. Project Success Criteria

- Core CRM modules operate reliably.
- Users can manage customer relationships efficiently.
- CRM records maintain correct relationships.
- Workspace permissions are enforced.
- The interface provides a consistent experience.
- AI agents can retrieve relevant authorized information.
- AI agents can execute approved CRM operations safely.
- The application remains maintainable and extensible.
- Existing functionality remains stable during development.

---

## 15. Documentation References

The following documents collectively define the FLOW development environment:

| Document | Responsibility |
| --- | --- |
| `architecture.md` | System architecture and technical design |
| `project-overview.md` | Product vision, scope, and requirements |
| `code-standards.md` | Coding conventions and development standards |
| `ui-rules.md` | UI/UX and design system requirements |
| `library-docs.md` | Dependencies and technical references |
| `build-plan.md` | Development roadmap and milestones |
| `progress-trackers.md` | Implementation progress and task tracking |

All documentation must remain consistent with the actual repository implementation.
