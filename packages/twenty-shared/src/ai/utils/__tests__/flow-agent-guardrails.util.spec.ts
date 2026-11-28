import { FLOW_AGENT_PERSONAS } from '@/ai/constants/flow-agent-personas.const';
import { requiresSensitiveActionConfirmation } from '@/ai/utils/requires-sensitive-action-confirmation.util';
import { sanitizeTextForAgentAudit } from '@/ai/utils/sanitize-text-for-agent-audit.util';
import { SidePanelPages } from '@/types/SidePanelPages';

describe('FLOW CRM shared AI guardrails and routing', () => {
  it('defines all five FLOW CRM agent personas with confirmation enabled', () => {
    expect(Object.keys(FLOW_AGENT_PERSONAS)).toEqual([
      'crm_assistant',
      'contact_management',
      'sales_assistant',
      'task_management',
      'workflow_agent',
    ]);

    for (const persona of Object.values(FLOW_AGENT_PERSONAS)) {
      expect(persona.requiresConfirmationForSensitiveActions).toBe(true);
      expect(persona.allowedToolCategories.length).toBeGreaterThan(0);
    }
  });

  it('requires confirmation for destructive, bulk, external, permission-changing, workflow, and code/schema tools', () => {
    expect(requiresSensitiveActionConfirmation('delete_one_person')).toEqual({
      requiresConfirmation: true,
      reason: 'permanent_deletion',
    });
    expect(
      requiresSensitiveActionConfirmation('update_many_opportunity'),
    ).toEqual({
      requiresConfirmation: true,
      reason: 'bulk_mutation',
    });
    expect(requiresSensitiveActionConfirmation('send_email_message')).toEqual({
      requiresConfirmation: true,
      reason: 'external_communication',
    });
    expect(requiresSensitiveActionConfirmation('http_request')).toEqual({
      requiresConfirmation: true,
      reason: 'external_communication',
    });
    expect(requiresSensitiveActionConfirmation('save_campaign')).toEqual({
      requiresConfirmation: true,
      reason: 'external_communication',
    });
    expect(requiresSensitiveActionConfirmation('assign_role_to_agent')).toEqual(
      {
        requiresConfirmation: true,
        reason: 'permission_or_security_change',
      },
    );
    expect(requiresSensitiveActionConfirmation('share_record')).toEqual({
      requiresConfirmation: true,
      reason: 'permission_or_security_change',
    });
    expect(requiresSensitiveActionConfirmation('update_agent')).toEqual({
      requiresConfirmation: true,
      reason: 'permission_or_security_change',
    });
    expect(requiresSensitiveActionConfirmation('run_workflow_version')).toEqual(
      {
        requiresConfirmation: true,
        reason: 'workflow_execution',
      },
    );
    expect(
      requiresSensitiveActionConfirmation('activate_workflow_version'),
    ).toEqual({
      requiresConfirmation: true,
      reason: 'workflow_execution',
    });
    expect(requiresSensitiveActionConfirmation('app_sync_contacts')).toEqual({
      requiresConfirmation: true,
      reason: 'code_or_schema_mutation',
    });
    expect(requiresSensitiveActionConfirmation('code_interpreter')).toEqual({
      requiresConfirmation: true,
      reason: 'code_or_schema_mutation',
    });
    expect(
      requiresSensitiveActionConfirmation('custom_sensitive_tool', {
        isDestructive: true,
      }),
    ).toEqual({
      requiresConfirmation: true,
      reason: 'destructive_action',
    });
  });

  it('does not flag safe read-only or single-record read tools as sensitive', () => {
    expect(requiresSensitiveActionConfirmation('find_many_person')).toEqual({
      requiresConfirmation: false,
    });
    expect(
      requiresSensitiveActionConfirmation('generate_sales_summary'),
    ).toEqual({
      requiresConfirmation: false,
    });
    expect(requiresSensitiveActionConfirmation('list_roles')).toEqual({
      requiresConfirmation: false,
    });
  });

  it('redacts secrets, strips invisible bidi/control characters, and truncates text safely for agent audit logs', () => {
    const raw =
      '\u202EA\u200BAuthorization: Bearer secret-jwt-token.123 ghp_1234567890abcdef OPENAI_API_KEY=sk-proj-1234567890abcdef token=abc123\nNext line';
    const sanitized = sanitizeTextForAgentAudit(raw, 160);

    expect(sanitized).not.toContain('\u202E');
    expect(sanitized).not.toContain('\u200B');
    expect(sanitized).not.toContain('secret-jwt-token');
    expect(sanitized).not.toContain('ghp_1234567890abcdef');
    expect(sanitized).not.toContain('sk-proj-1234567890abcdef');
    expect(sanitized).not.toContain('abc123');
    expect(sanitized).toContain('[REDACTED]');
    expect(sanitized.length).toBeLessThanOrEqual(160);
  });

  it('exposes Notifications in SidePanelPages', () => {
    expect(SidePanelPages.Notifications).toBe('notifications');
  });
});
