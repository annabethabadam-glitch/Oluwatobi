# FLOW CRM — UI Rules & Design System

User Interface and Experience Specification | Version 1.0

- **Document:** `ui-rules.md`
- **Status:** Foundational UI Specification
- **Applies to:** All FLOW CRM user-facing interfaces

**Purpose:** Define consistent visual, interaction, accessibility, and responsive-design rules for FLOW CRM while respecting the existing Twenty CRM design system and component conventions.

---

## 1. Purpose and Authority

This document defines the user interface and user experience standards for FLOW CRM. It applies to dashboards, CRM modules, settings, dialogs, forms, tables, navigation, notifications, and AI-assisted experiences.

The existing FLOW/Twenty codebase is the implementation authority for design tokens, component libraries, styling approach, icon system, and interaction patterns. Inspect and reuse existing design-system resources before creating new ones.

Do not introduce a parallel design system or replace existing components without a documented product or technical reason.

---

## 2. Product Experience Principles

- **Clarity:** users should understand what they are viewing and what actions are available.
- **Consistency:** common actions and components should behave consistently across modules.
- **Efficiency:** minimize unnecessary clicks, repeated data entry, and visual noise.
- **Hierarchy:** make important information and primary actions easy to identify.
- **Predictability:** avoid surprising navigation, destructive actions, or state changes.
- **Accessibility:** support keyboard use, readable contrast, labels, and assistive technologies.
- **Responsiveness:** keep workflows usable across supported screen sizes.
- **Trust:** clearly communicate loading, success, failure, permissions, and AI actions.

---

## 3. Visual Design Foundation

### 3.1 Design Tokens

Use the design tokens and theme system already defined in the repository. Prefer semantic tokens for colors, spacing, typography, borders, shadows, and radii. Do not hard-code arbitrary values when an established token exists.

- Use semantic color roles such as background, foreground, muted, border, primary, destructive, and success where supported.
- Respect the existing light and dark theme behavior.
- Avoid adding new colors for one-off decoration.
- Keep token usage consistent across modules.

### 3.2 Typography

- Use the existing font family and type scale.
- Establish clear hierarchy between page titles, section headings, labels, body text, helper text, and metadata.
- Use readable line lengths and line heights.
- Do not use typography size or weight as the only way to communicate status.

### 3.3 Spacing and Layout

- Use the existing spacing scale.
- Align page content to consistent layout boundaries.
- Group related controls and information.
- Use whitespace to separate sections rather than excessive borders or decoration.
- Avoid cramped forms and dense layouts without clear hierarchy.

### 3.4 Borders, Radius, and Elevation

- Follow existing component radii and border conventions.
- Use shadows sparingly and consistently.
- Use elevation to communicate meaningful layering, such as menus, dialogs, and popovers.
- Avoid decorative card borders where layout grouping is sufficient.

---

## 4. Application Shell and Navigation

- Keep primary navigation consistent across authenticated pages.
- Use clear labels and recognizable icons from the existing icon library.
- Show the current location or selected navigation item clearly.
- Group navigation items by user task or product area.
- Keep workspace and account controls discoverable.
- Avoid unnecessary navigation depth.
- Ensure navigation remains usable at supported viewport widths.
- Preserve existing keyboard and focus behavior.

---

## 5. Page Layout Rules

- Every page should have a clear purpose and information hierarchy.
- Use consistent page headers, titles, descriptions, and primary actions.
- Keep primary actions in predictable locations.
- Use the existing page and panel layout patterns.
- Avoid introducing multiple competing primary actions.
- Keep related filters, tabs, and content visually grouped.
- Provide useful empty states when a module has no records.
- Ensure long pages and tables remain navigable.

---

## 6. Data Tables and Record Lists

- Use the established table or record-list component.
- Keep column labels concise and meaningful.
- Align values consistently by data type.
- Use consistent row heights and spacing.
- Provide clear hover, selected, and focus states.
- Support sorting, filtering, and pagination when required by the feature.
- Avoid loading unbounded record collections.
- Make row actions discoverable without cluttering every row.
- Preserve selection state and communicate bulk-action scope clearly.
- Provide useful empty, loading, and error states.

---

## 7. Forms and Input Controls

- Use shared form components and validation patterns.
- Place labels visibly and associate them with their controls.
- Use helper text for constraints or clarification.
- Mark required fields clearly and consistently.
- Validate input at appropriate times and on the server.
- Show errors next to the relevant field where possible.
- Preserve user input when recoverable errors occur.
- Use appropriate input types and autocomplete behavior.
- Group related fields logically.
- Prevent accidental double submission and communicate submission state.

---

## 8. Buttons and Actions

- Use the established button variants and sizes.
- Reserve the primary style for the main action in a context.
- Use secondary or tertiary styles for supporting actions.
- Use destructive styling for irreversible or harmful actions.
- Use clear action labels that describe the result.
- Provide disabled and loading states where appropriate.
- Do not use an icon alone for an action unless its meaning is widely understood and an accessible label is provided.
- Avoid duplicate controls that perform the same action.

---

## 9. Dialogs, Drawers, Menus, and Popovers

- Use dialogs for focused tasks requiring attention or confirmation.
- Use drawers or side panels only where consistent with existing product patterns.
- Keep dialog titles and actions clear.
- Ensure focus moves into an opened dialog and returns appropriately when it closes.
- Support `Escape` and expected keyboard behavior where appropriate.
- Prevent background interaction when a modal dialog is active.
- Use confirmation dialogs for destructive or consequential actions.
- Avoid nesting overlays unnecessarily.

---

## 10. Feedback and System States

### Loading

Use a loading indicator or skeleton that reflects the expected content shape. Avoid blank screens where a clear loading state is possible.

### Empty

Explain why the area is empty and provide a relevant next action when the user has permission to perform it.

### Error

Explain what failed in plain language and provide a safe recovery action where possible. Do not expose internal stack traces or sensitive details.

### Success

Confirm completed actions with concise feedback. Do not report success until the operation has actually succeeded.

### Disabled and Restricted

Communicate unavailable actions clearly. Do not rely on hiding a control as the only permission enforcement.

---

## 11. Search, Filters, and Views

- Keep search placement and behavior consistent across relevant modules.
- Use clear filter labels and understandable filter values.
- Make active filters visible and removable.
- Provide a clear way to reset filters when appropriate.
- Preserve filter state when expected by the established product behavior.
- Ensure search and filter results respect user permissions and workspace boundaries.
- Do not imply that a filtered result represents all records.

---

## 12. Responsive Design

- Follow the repository's supported breakpoints and responsive utilities.
- Prioritize core workflows on smaller screens.
- Avoid horizontal overflow unless the content is inherently tabular and the established pattern supports it.
- Adapt navigation, tables, forms, and dialogs to available space.
- Keep controls large enough to use comfortably with touch input.
- Test layouts at representative narrow, medium, and wide viewport sizes.
- Do not introduce arbitrary breakpoints when existing ones are suitable.

---

## 13. Accessibility

- Use semantic elements for navigation, headings, buttons, forms, and tables.
- Ensure all interactive controls are keyboard accessible.
- Maintain visible focus indicators.
- Provide accessible names for icon-only controls.
- Associate labels and descriptions with form controls.
- Use sufficient text and component contrast according to applicable accessibility standards.
- Do not communicate status through color alone.
- Provide meaningful alternative text for informative images.
- Respect reduced-motion preferences where animation is used.
- Ensure dialogs and menus manage focus correctly.

---

## 14. Motion and Interaction

- Use motion only when it clarifies a state change or interaction.
- Keep transitions brief and consistent with the existing design system.
- Avoid distracting or continuous decorative animation.
- Respect reduced-motion preferences.
- Provide immediate feedback for user actions where possible.
- Prevent controls from appearing interactive when they are not.

---

## 15. CRM-Specific Interface Rules

### Contacts and Companies

- Make record identity and key attributes easy to scan.
- Show relationships and activity history in a consistent location.
- Keep create and edit flows predictable.
- Clearly distinguish archived, inactive, and active records where those states exist.

### Opportunities and Pipelines

- Make stage, owner, value, and expected close date easy to identify.
- Use consistent stage labels and status indicators.
- Communicate drag-and-drop or stage-change results clearly.
- Do not rely on color alone to distinguish stages.

### Tasks and Activities

- Make assignee, due date, status, and related record visible.
- Distinguish overdue, upcoming, and completed states clearly.
- Keep activity chronology understandable.
- Confirm completion or reassignment actions.

### Workspace and Settings

- Group settings by purpose.
- Clearly communicate the scope of workspace-level changes.
- Make role and permission effects understandable.
- Require appropriate confirmation for consequential access changes.

---

## 16. AI Assistant Interface Rules

- Clearly distinguish AI-generated suggestions from confirmed CRM data and completed actions.
- Show when an agent is processing, waiting for input, or has completed a task.
- Display tool-driven actions in understandable language.
- Ask for confirmation before sensitive or irreversible operations.
- Never show an action as completed before the backend confirms success.
- Communicate when the agent cannot access information because of permissions.
- Allow users to review proposed changes before applying them where appropriate.
- Provide clear failure and retry states.
- Do not expose hidden prompts, credentials, internal reasoning, or sensitive tool data.

---

## 17. Content and Microcopy

- Use concise, direct, professional language.
- Use consistent terminology across the product.
- Prefer action-oriented button labels.
- Avoid vague messages such as `Something went wrong` when a more useful explanation is available.
- Use consistent date, time, number, and currency formatting.
- Avoid unexplained technical jargon in user-facing messages.
- Ensure empty states and helper text guide the user without overwhelming them.

---

## 18. UI Implementation Rules

- Inspect and reuse existing design-system components before building new UI.
- Use existing tokens, themes, icons, and responsive utilities.
- Keep presentation logic separate from business operations.
- Do not duplicate component styles across modules unnecessarily.
- Avoid direct DOM manipulation when the framework provides an appropriate declarative pattern.
- Ensure components expose accessible labels and states.
- Test interactive states, not only the default appearance.
- Update shared components carefully because changes may affect multiple modules.

---

## 19. UI Review Checklist

- [ ] The page follows existing FLOW/Twenty design patterns.
- [ ] Visual hierarchy and primary actions are clear.
- [ ] Spacing, typography, colors, and radii use established tokens.
- [ ] Loading, empty, error, success, and disabled states are handled.
- [ ] Forms have clear labels and validation feedback.
- [ ] Tables and lists remain usable with realistic data volumes.
- [ ] Responsive layouts work at supported breakpoints.
- [ ] Keyboard navigation and focus states are usable.
- [ ] Contrast and accessible names are appropriate.
- [ ] AI suggestions and completed actions are clearly distinguished.
- [ ] No unnecessary one-off components or styles were introduced.

---

## 20. Maintenance and Change Control

This document must evolve with the actual design system and product implementation. When shared UI patterns or tokens change, update this document and review affected modules for consistency.

Do not treat this document as evidence that a visual feature has already been implemented. It defines the expected standard against which implementation should be reviewed.
