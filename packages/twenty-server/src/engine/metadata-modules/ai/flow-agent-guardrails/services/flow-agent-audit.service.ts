import { Injectable, Logger } from '@nestjs/common';
import {
  requiresSensitiveActionConfirmation,
  sanitizeTextForAgentAudit,
} from 'twenty-shared/ai';

export type FlowAgentToolAuditEntry = {
  workspaceId: string;
  actorUserId?: string;
  agentId?: string;
  toolName: string;
  outcome: 'succeeded' | 'denied' | 'failed';
  summary: string;
};

@Injectable()
export class FlowAgentAuditService {
  private readonly logger = new Logger(FlowAgentAuditService.name);

  logToolExecution(entry: FlowAgentToolAuditEntry): void {
    const classification = requiresSensitiveActionConfirmation(entry.toolName);
    const sanitizedSummary = sanitizeTextForAgentAudit(entry.summary, 200);

    const payload = {
      workspaceId: entry.workspaceId,
      actorUserId: entry.actorUserId ?? 'system',
      agentId: entry.agentId ?? null,
      toolName: entry.toolName,
      outcome: entry.outcome,
      sensitiveAction: classification.requiresConfirmation,
      sensitiveActionReason: classification.reason ?? null,
      summary: sanitizedSummary,
    };

    if (entry.outcome === 'succeeded') {
      this.logger.log(JSON.stringify(payload));

      return;
    }

    this.logger.warn(JSON.stringify(payload));
  }
}
