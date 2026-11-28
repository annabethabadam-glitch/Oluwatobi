import { useLingui } from '@lingui/react/macro';
import { styled } from '@linaria/react';
import { type ReactNode, useEffect, useMemo, useRef } from 'react';
import { themeCssVariables } from 'twenty-ui/theme';

import { useAiChatInstanceOrThrow } from '@/ai-chat/hooks/useAiChatInstanceOrThrow';
import { AiChatPendingToolCallRequests } from '@/ai-chat/tool-calls/components/AiChatPendingToolCallRequests';
import { useAiChatPendingToolCalls } from '@/ai-chat/tool-calls/hooks/useAiChatPendingToolCalls';
import { currentWorkspaceState } from '@/auth/states/currentWorkspaceState';
import { useNotifications } from '@/notifications/hooks/useNotifications';
import {
  buildNotificationFromPendingToolCall,
  type PendingToolCallNotificationLabels,
} from '@/notifications/utils/buildNotificationFromPendingToolCall';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';

const StyledInputStack = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const StyledBlockingToolInset = styled.div`
  box-sizing: border-box;
  width: 100%;

  &[data-docked] {
    padding: 0 ${themeCssVariables.spacing[2]};
  }

  &[data-docked] [data-blocking-tool-card] {
    border-bottom: 0;
    border-radius: ${themeCssVariables.border.radius.sm}
      ${themeCssVariables.border.radius.sm} 0 0;
  }
`;

type AiChatPendingAskGateProps = {
  children: ReactNode;
};

export const AiChatPendingAskGate = ({
  children,
}: AiChatPendingAskGateProps) => {
  const { t } = useLingui();
  const { threadId } = useAiChatInstanceOrThrow();
  const { addNotification } = useNotifications();
  const currentWorkspace = useAtomStateValue(currentWorkspaceState);
  const workspaceId = currentWorkspace?.id ?? null;
  const notifiedToolCallKeysRef = useRef<Set<string>>(new Set());

  const labels = useMemo<PendingToolCallNotificationLabels>(
    () => ({
      approvalTitle: t`AI approval requested`,
      inputRequestedTitle: t`AI input requested`,
      approvalDescription: (toolLabel, summary) =>
        summary.length > 0
          ? t`${toolLabel}: ${summary}`
          : t`Review and confirm ${toolLabel}.`,
      inputRequestedDescription: t`FLOW AI is waiting for your input to continue.`,
    }),
    [t],
  );

  const pendingToolCalls = useAiChatPendingToolCalls();
  const hasPendingToolCalls = pendingToolCalls.length > 0;
  const isComposerShown = pendingToolCalls.every(
    (pendingToolCall) =>
      pendingToolCall.kind === 'toolCallApproval' &&
      !pendingToolCall.isPostedByWorkflow,
  );

  useEffect(() => {
    for (const pendingToolCall of pendingToolCalls) {
      const notificationKey = `${threadId ?? 'active'}:${pendingToolCall.toolCallId}`;

      if (notifiedToolCallKeysRef.current.has(notificationKey)) {
        continue;
      }

      const notification = buildNotificationFromPendingToolCall({
        pendingToolCall,
        labels,
        threadId,
        workspaceId,
      });

      if (notification !== null) {
        notifiedToolCallKeysRef.current.add(notificationKey);
        addNotification(notification);
      }
    }
  }, [addNotification, labels, pendingToolCalls, threadId, workspaceId]);

  return (
    <StyledInputStack>
      {hasPendingToolCalls && (
        <StyledBlockingToolInset data-docked={isComposerShown || undefined}>
          <AiChatPendingToolCallRequests pendingToolCalls={pendingToolCalls} />
        </StyledBlockingToolInset>
      )}
      {isComposerShown && children}
    </StyledInputStack>
  );
};
