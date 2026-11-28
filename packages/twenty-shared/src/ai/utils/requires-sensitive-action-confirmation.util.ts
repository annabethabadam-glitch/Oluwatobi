export type SensitiveActionClassification = {
  requiresConfirmation: boolean;
  reason?:
    | 'permanent_deletion'
    | 'bulk_mutation'
    | 'external_communication'
    | 'permission_or_security_change'
    | 'workflow_execution'
    | 'code_or_schema_mutation'
    | 'destructive_action';
};

export type SensitiveToolDescriptorMeta = {
  isDestructive?: boolean;
  hasApproval?: boolean;
};

const PERMANENT_DELETION_PREFIXES = ['delete_', 'destroy_', 'soft_delete_'];
const BULK_MUTATION_SUBSTRINGS = ['_many_', 'bulk_', 'merge_many_'];
const EXTERNAL_COMMUNICATION_PATTERNS = [
  'send_email',
  'send_campaign',
  'save_campaign',
  'dispatch_',
  'publish_',
  'http_request',
];
const PERMISSION_SECURITY_PATTERNS = [
  'role',
  'permission',
  'api_key',
  'webhook',
  'workspace_member',
  'share_record',
  'create_agent',
  'update_agent',
];
const WORKFLOW_EXECUTION_TOOL_NAMES = new Set([
  'activate_workflow_version',
  'deactivate_workflow_version',
  'run_workflow_version',
]);
const CODE_OR_SCHEMA_MUTATION_TOOL_NAMES = new Set([
  'code_interpreter',
  'create_object_metadata',
  'update_object_metadata',
  'create_field_metadata',
  'update_field_metadata',
]);

export const requiresSensitiveActionConfirmation = (
  toolName: string,
  descriptorMeta?: SensitiveToolDescriptorMeta,
): SensitiveActionClassification => {
  const normalized = toolName.trim().toLowerCase();

  if (normalized.length === 0) {
    return { requiresConfirmation: false };
  }

  if (
    PERMANENT_DELETION_PREFIXES.some((prefix) => normalized.startsWith(prefix))
  ) {
    return {
      requiresConfirmation: true,
      reason: 'permanent_deletion',
    };
  }

  if (
    BULK_MUTATION_SUBSTRINGS.some((segment) => normalized.includes(segment)) &&
    !normalized.startsWith('find_') &&
    !normalized.startsWith('search_') &&
    !normalized.startsWith('group_by_')
  ) {
    return {
      requiresConfirmation: true,
      reason: 'bulk_mutation',
    };
  }

  if (
    EXTERNAL_COMMUNICATION_PATTERNS.some((pattern) =>
      normalized.includes(pattern),
    )
  ) {
    return {
      requiresConfirmation: true,
      reason: 'external_communication',
    };
  }

  if (
    PERMISSION_SECURITY_PATTERNS.some((pattern) =>
      normalized.includes(pattern),
    ) &&
    !normalized.startsWith('get_') &&
    !normalized.startsWith('list_') &&
    !normalized.startsWith('find_') &&
    !normalized.startsWith('view_')
  ) {
    return {
      requiresConfirmation: true,
      reason: 'permission_or_security_change',
    };
  }

  if (WORKFLOW_EXECUTION_TOOL_NAMES.has(normalized)) {
    return {
      requiresConfirmation: true,
      reason: 'workflow_execution',
    };
  }

  if (
    normalized.startsWith('app_') ||
    CODE_OR_SCHEMA_MUTATION_TOOL_NAMES.has(normalized)
  ) {
    return {
      requiresConfirmation: true,
      reason: 'code_or_schema_mutation',
    };
  }

  if (descriptorMeta?.isDestructive || descriptorMeta?.hasApproval) {
    return {
      requiresConfirmation: true,
      reason: 'destructive_action',
    };
  }

  return { requiresConfirmation: false };
};
