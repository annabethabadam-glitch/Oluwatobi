import { type AiChatPendingToolCall } from '@/ai-chat/tool-calls/types/AiChatPendingToolCall';
import { type NotificationItem } from '@/notifications/types/NotificationItem';
import { isSafeInternalNotificationPath } from '@/notifications/utils/notificationFilters';

const SAFE_SEGMENT_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

export type PendingToolCallNotificationLabels = {
  approvalTitle: string;
  inputRequestedTitle: string;
  approvalDescription: (toolLabel: string, summary: string) => string;
  inputRequestedDescription: string;
};

const clampNotificationText = (value: string, maxLength = 200): string =>
  value.length <= maxLength ? value : `${value.slice(0, maxLength - 3)}...`;

const buildSafeAiChatPath = (threadId?: string): string => {
  if (typeof threadId === 'string' && SAFE_SEGMENT_PATTERN.test(threadId)) {
    const candidate = `/chat/${threadId}`;

    if (isSafeInternalNotificationPath(candidate)) {
      return candidate;
    }
  }

  return '/chat';
};

export const buildNotificationFromPendingToolCall = ({
  pendingToolCall,
  labels,
  threadId,
  workspaceId,
  nowIso = new Date().toISOString(),
}: {
  pendingToolCall: AiChatPendingToolCall;
  labels: PendingToolCallNotificationLabels;
  threadId?: string;
  workspaceId?: string | null;
  nowIso?: string;
}): NotificationItem | null => {
  const rawToolCallId = pendingToolCall.toolCallId;

  if (
    typeof rawToolCallId !== 'string' ||
    !SAFE_SEGMENT_PATTERN.test(rawToolCallId)
  ) {
    return null;
  }

  const threadSegment =
    typeof threadId === 'string' && SAFE_SEGMENT_PATTERN.test(threadId)
      ? threadId
      : 'active';
  const actionPath = buildSafeAiChatPath(threadId);

  if (pendingToolCall.kind === 'toolCallApproval') {
    const toolLabel = clampNotificationText(
      pendingToolCall.proposal.toolLabel || pendingToolCall.proposal.toolName,
      80,
    );
    const summary = clampNotificationText(
      pendingToolCall.proposal.summary || '',
      140,
    );

    return {
      id: clampNotificationText(
        `ai-approval-${threadSegment}-${rawToolCallId}`,
      ),
      title: clampNotificationText(labels.approvalTitle),
      description: clampNotificationText(
        labels.approvalDescription(toolLabel, summary),
      ),
      createdAt: nowIso,
      isRead: false,
      category: 'ai_confirmation',
      actionPath,
      workspaceId: workspaceId ?? undefined,
    };
  }

  return {
    id: clampNotificationText(`ai-input-${threadSegment}-${rawToolCallId}`),
    title: clampNotificationText(labels.inputRequestedTitle),
    description: clampNotificationText(labels.inputRequestedDescription),
    createdAt: nowIso,
    isRead: false,
    category: 'ai_confirmation',
    actionPath,
    workspaceId: workspaceId ?? undefined,
  };
};
