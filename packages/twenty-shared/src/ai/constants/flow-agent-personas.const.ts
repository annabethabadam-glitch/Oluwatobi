import { ToolCategory } from '../constants/tool-category.const';
import {
  type FlowAgentPersonaDefinition,
  type FlowAgentRoleId,
} from '../types/FlowAgentRoleId';

export const FLOW_AGENT_PERSONAS: Record<
  FlowAgentRoleId,
  FlowAgentPersonaDefinition
> = {
  crm_assistant: {
    id: 'crm_assistant',
    label: 'FLOW CRM Assistant',
    purpose:
      'General workspace Q&A, record search, relationship summaries, and guided record navigation.',
    allowedToolCategories: [
      ToolCategory.DATABASE_CRUD,
      ToolCategory.VIEW,
      ToolCategory.PAGE_LAYOUT,
    ],
    readOnlyByDefault: false,
    requiresConfirmationForSensitiveActions: true,
  },
  contact_management: {
    id: 'contact_management',
    label: 'Contact Management Agent',
    purpose:
      'Contact lookup, duplicate hygiene review, company association checks, and safe contact creation/updates.',
    allowedToolCategories: [ToolCategory.DATABASE_CRUD, ToolCategory.VIEW],
    readOnlyByDefault: false,
    requiresConfirmationForSensitiveActions: true,
  },
  sales_assistant: {
    id: 'sales_assistant',
    label: 'Sales Assistant Agent',
    purpose:
      'Opportunity pipeline summaries, stage analysis, deal follow-up briefs, and revenue forecasting.',
    allowedToolCategories: [
      ToolCategory.DATABASE_CRUD,
      ToolCategory.PAGE_LAYOUT,
      ToolCategory.VIEW,
    ],
    readOnlyByDefault: false,
    requiresConfirmationForSensitiveActions: true,
  },
  task_management: {
    id: 'task_management',
    label: 'Task Management Agent',
    purpose:
      'Overdue task tracking, daily follow-up prioritization, and controlled task creation or completion.',
    allowedToolCategories: [ToolCategory.DATABASE_CRUD, ToolCategory.VIEW],
    readOnlyByDefault: false,
    requiresConfirmationForSensitiveActions: true,
  },
  workflow_agent: {
    id: 'workflow_agent',
    label: 'Workflow Agent',
    purpose:
      'Controlled workflow inspection, drafting, and activation with mandatory approval for destructive or external actions.',
    allowedToolCategories: [
      ToolCategory.WORKFLOW,
      ToolCategory.DATABASE_CRUD,
      ToolCategory.ACTION,
    ],
    readOnlyByDefault: false,
    requiresConfirmationForSensitiveActions: true,
  },
};
