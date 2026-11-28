import { useLingui } from '@lingui/react/macro';
import { useCallback, useMemo } from 'react';

import { currentWorkspaceState } from '@/auth/states/currentWorkspaceState';
import { useListenToObjectRecordOperationBrowserEvent } from '@/browser-event/hooks/useListenToObjectRecordOperationBrowserEvent';
import { type ObjectRecordOperationBrowserEventDetail } from '@/browser-event/types/ObjectRecordOperationBrowserEventDetail';
import { useNotifications } from '@/notifications/hooks/useNotifications';
import {
  buildNotificationFromObjectRecordEvent,
  type ObjectRecordNotificationLabels,
} from '@/notifications/utils/buildNotificationFromObjectRecordEvent';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';

export const NotificationEventsEffect = () => {
  const { t } = useLingui();
  const { addNotification } = useNotifications();
  const currentWorkspace = useAtomStateValue(currentWorkspaceState);
  const workspaceId = currentWorkspace?.id ?? null;

  const labels = useMemo<ObjectRecordNotificationLabels>(
    () => ({
      taskAssignedTitle: t`Task assigned`,
      taskCreatedTitle: t`Task created`,
      taskUpdatedTitle: t`Task updated`,
      opportunityCreatedTitle: t`Opportunity created`,
      opportunityUpdatedTitle: t`Opportunity updated`,
      workflowCompletedTitle: t`Workflow run completed`,
      workflowFailedTitle: t`Workflow run failed`,
      workflowStoppedTitle: t`Workflow run stopped`,
      untitledTaskLabel: t`Untitled task`,
      untitledOpportunityLabel: t`Untitled opportunity`,
      untitledWorkflowLabel: t`Workflow run`,
      taskCreatedDescription: (title) => t`New task: ${title}`,
      taskAssignedDescription: (title) => t`Assignment updated for ${title}`,
      taskUpdatedDescription: (title) => t`Follow-up updated for ${title}`,
      opportunityCreatedDescription: (name) => t`New opportunity: ${name}`,
      opportunityStageChangedDescription: (name, stage) =>
        t`${name} moved to ${stage}`,
      opportunityUpdatedDescription: (name) =>
        t`Deal details updated for ${name}`,
      workflowCompletedDescription: (name) =>
        t`Completed workflow run: ${name}`,
      workflowFailedDescription: (name) => t`Workflow run failed: ${name}`,
      workflowStoppedDescription: (name) => t`Workflow run stopped: ${name}`,
    }),
    [t],
  );

  const handleObjectRecordOperationBrowserEvent = useCallback(
    (detail: ObjectRecordOperationBrowserEventDetail) => {
      const notification = buildNotificationFromObjectRecordEvent({
        detail,
        labels,
        workspaceId,
      });

      if (notification !== null) {
        addNotification(notification);
      }
    },
    [addNotification, labels, workspaceId],
  );

  useListenToObjectRecordOperationBrowserEvent({
    onObjectRecordOperationBrowserEvent:
      handleObjectRecordOperationBrowserEvent,
    operationTypes: ['create-one', 'update-one'],
  });

  return null;
};
