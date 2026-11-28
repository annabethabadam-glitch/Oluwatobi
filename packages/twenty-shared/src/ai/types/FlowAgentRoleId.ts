import { type ToolCategory } from '../constants/tool-category.const';

export type FlowAgentRoleId =
  | 'crm_assistant'
  | 'contact_management'
  | 'sales_assistant'
  | 'task_management'
  | 'workflow_agent';

export type FlowAgentPersonaDefinition = {
  id: FlowAgentRoleId;
  label: string;
  purpose: string;
  allowedToolCategories: readonly ToolCategory[];
  readOnlyByDefault: boolean;
  requiresConfirmationForSensitiveActions: boolean;
};
