import { type ObjectRecordOperationBrowserEventDetail } from '@/browser-event/types/ObjectRecordOperationBrowserEventDetail';
import { type NotificationItem } from '@/notifications/types/NotificationItem';
import { isSafeInternalNotificationPath } from '@/notifications/utils/notificationFilters';
import { isNonEmptyString } from '@sniptt/guards';

const SAFE_RECORD_ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

export type ObjectRecordNotificationLabels = {
  taskAssignedTitle: string;
  taskCreatedTitle: string;
  taskUpdatedTitle: string;
  opportunityCreatedTitle: string;
  opportunityUpdatedTitle: string;
  untitledTaskLabel: string;
  untitledOpportunityLabel: string;
  taskCreatedDescription: (title: string) => string;
  taskAssignedDescription: (title: string) => string;
  taskUpdatedDescription: (title: string) => string;
  opportunityCreatedDescription: (name: string) => string;
  opportunityStageChangedDescription: (name: string, stage: string) => string;
  opportunityUpdatedDescription: (name: string) => string;
};

const clampNotificationText = (value: string, maxLength = 200): string =>
  value.length <= maxLength ? value : `${value.slice(0, maxLength - 3)}...`;

const buildSafeRecordActionPath = (
  objectNameSingular: 'task' | 'opportunity',
  recordId: unknown,
): string | undefined => {
  if (typeof recordId !== 'string' || !SAFE_RECORD_ID_PATTERN.test(recordId)) {
    return undefined;
  }

  const candidatePath = `/object/${objectNameSingular}/${recordId}`;

  return isSafeInternalNotificationPath(candidatePath)
    ? candidatePath
    : undefined;
};

const readRecordLabel = (
  record: Record<string, unknown> | undefined,
  fieldName: 'title' | 'name',
  fallback: string,
): string => {
  const rawValue = record?.[fieldName];

  if (typeof rawValue === 'string' && rawValue.trim().length > 0) {
    return clampNotificationText(rawValue.trim(), 120);
  }

  return fallback;
};

export const buildNotificationFromObjectRecordEvent = ({
  detail,
  labels,
  workspaceId,
  nowIso = new Date().toISOString(),
}: {
  detail: ObjectRecordOperationBrowserEventDetail;
  labels: ObjectRecordNotificationLabels;
  workspaceId?: string | null;
  nowIso?: string;
}): NotificationItem | null => {
  const objectNameSingular = detail.objectMetadataItem?.nameSingular;

  if (objectNameSingular !== 'task' && objectNameSingular !== 'opportunity') {
    return null;
  }

  const { operation } = detail;

  if (operation.type !== 'create-one' && operation.type !== 'update-one') {
    return null;
  }

  if (objectNameSingular === 'task') {
    if (operation.type === 'create-one') {
      const record = operation.createdRecord as Record<string, unknown>;
      const recordId =
        typeof record.id === 'string' && SAFE_RECORD_ID_PATTERN.test(record.id)
          ? record.id
          : `${Date.now()}`;
      const titleLabel = readRecordLabel(
        record,
        'title',
        labels.untitledTaskLabel,
      );
      const hasAssignee = isNonEmptyString(
        typeof record.assigneeId === 'string' ? record.assigneeId : '',
      );

      return {
        id: clampNotificationText(`crm-task-create-${recordId}`),
        title: clampNotificationText(
          hasAssignee ? labels.taskAssignedTitle : labels.taskCreatedTitle,
        ),
        description: clampNotificationText(
          hasAssignee
            ? labels.taskAssignedDescription(titleLabel)
            : labels.taskCreatedDescription(titleLabel),
        ),
        createdAt: nowIso,
        isRead: false,
        category: hasAssignee ? 'assignment' : 'task_reminder',
        actionPath: buildSafeRecordActionPath('task', record.id),
        workspaceId: workspaceId ?? undefined,
      };
    }

    const { recordId, updatedFields, updatedRecord } =
      operation.result.updateInput;
    const changedKeys = Array.from(
      new Set(updatedFields.flatMap((entry) => Object.keys(entry))),
    );
    const hasAssignmentChange = changedKeys.includes('assigneeId');
    const hasTaskChange =
      hasAssignmentChange ||
      changedKeys.includes('dueAt') ||
      changedKeys.includes('status');

    if (!hasTaskChange) {
      return null;
    }

    const titleLabel = readRecordLabel(
      updatedRecord as Record<string, unknown> | undefined,
      'title',
      labels.untitledTaskLabel,
    );
    const safeRecordId = SAFE_RECORD_ID_PATTERN.test(recordId)
      ? recordId
      : `${Date.now()}`;
    const changeKey = changedKeys.sort().join('-');

    return {
      id: clampNotificationText(`crm-task-update-${safeRecordId}-${changeKey}`),
      title: clampNotificationText(
        hasAssignmentChange
          ? labels.taskAssignedTitle
          : labels.taskUpdatedTitle,
      ),
      description: clampNotificationText(
        hasAssignmentChange
          ? labels.taskAssignedDescription(titleLabel)
          : labels.taskUpdatedDescription(titleLabel),
      ),
      createdAt: nowIso,
      isRead: false,
      category: hasAssignmentChange ? 'assignment' : 'task_reminder',
      actionPath: buildSafeRecordActionPath('task', recordId),
      workspaceId: workspaceId ?? undefined,
    };
  }

  if (operation.type === 'create-one') {
    const record = operation.createdRecord as Record<string, unknown>;
    const recordId =
      typeof record.id === 'string' && SAFE_RECORD_ID_PATTERN.test(record.id)
        ? record.id
        : `${Date.now()}`;
    const nameLabel = readRecordLabel(
      record,
      'name',
      labels.untitledOpportunityLabel,
    );

    return {
      id: clampNotificationText(`crm-opportunity-create-${recordId}`),
      title: clampNotificationText(labels.opportunityCreatedTitle),
      description: clampNotificationText(
        labels.opportunityCreatedDescription(nameLabel),
      ),
      createdAt: nowIso,
      isRead: false,
      category: 'opportunity_update',
      actionPath: buildSafeRecordActionPath('opportunity', record.id),
      workspaceId: workspaceId ?? undefined,
    };
  }

  const { recordId, updatedFields, updatedRecord } =
    operation.result.updateInput;
  const changedKeys = Array.from(
    new Set(updatedFields.flatMap((entry) => Object.keys(entry))),
  );
  const hasRelevantOpportunityChange =
    changedKeys.includes('stage') ||
    changedKeys.includes('amount') ||
    changedKeys.includes('closeDate') ||
    changedKeys.includes('ownerId');

  if (!hasRelevantOpportunityChange) {
    return null;
  }

  const nameLabel = readRecordLabel(
    updatedRecord as Record<string, unknown> | undefined,
    'name',
    labels.untitledOpportunityLabel,
  );
  const updatedStageEntry = updatedFields.find(
    (entry) => typeof entry.stage === 'string',
  );
  const nextStage =
    typeof updatedStageEntry?.stage === 'string'
      ? updatedStageEntry.stage
      : typeof (updatedRecord as Record<string, unknown> | undefined)?.stage ===
          'string'
        ? ((updatedRecord as Record<string, unknown>).stage as string)
        : undefined;
  const safeRecordId = SAFE_RECORD_ID_PATTERN.test(recordId)
    ? recordId
    : `${Date.now()}`;
  const changeKey = changedKeys.sort().join('-');

  return {
    id: clampNotificationText(
      `crm-opportunity-update-${safeRecordId}-${changeKey}`,
    ),
    title: clampNotificationText(labels.opportunityUpdatedTitle),
    description: clampNotificationText(
      isNonEmptyString(nextStage)
        ? labels.opportunityStageChangedDescription(nameLabel, nextStage)
        : labels.opportunityUpdatedDescription(nameLabel),
    ),
    createdAt: nowIso,
    isRead: false,
    category: 'opportunity_update',
    actionPath: buildSafeRecordActionPath('opportunity', recordId),
    workspaceId: workspaceId ?? undefined,
  };
};
