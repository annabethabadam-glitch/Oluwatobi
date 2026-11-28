import { i18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import { act, render } from '@testing-library/react';
import { createStore, Provider as JotaiProvider } from 'jotai';

import { currentWorkspaceState } from '@/auth/states/currentWorkspaceState';
import { OBJECT_RECORD_OPERATION_BROWSER_EVENT_NAME } from '@/browser-event/constants/ObjectRecordOperationBrowserEventName';
import { type ObjectRecordOperationBrowserEventDetail } from '@/browser-event/types/ObjectRecordOperationBrowserEventDetail';
import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { NotificationEventsEffect } from '@/notifications/components/NotificationEventsEffect';
import { notificationsState } from '@/notifications/states/notificationsState';
import { buildNotificationFromObjectRecordEvent } from '@/notifications/utils/buildNotificationFromObjectRecordEvent';
import { buildNotificationFromPendingToolCall } from '@/notifications/utils/buildNotificationFromPendingToolCall';

i18n.load('en', {});
i18n.activate('en');

const RECORD_LABELS = {
  taskAssignedTitle: 'Task assigned',
  taskCreatedTitle: 'Task created',
  taskUpdatedTitle: 'Task updated',
  opportunityCreatedTitle: 'Opportunity created',
  opportunityUpdatedTitle: 'Opportunity updated',
  workflowCompletedTitle: 'Workflow run completed',
  workflowFailedTitle: 'Workflow run failed',
  workflowStoppedTitle: 'Workflow run stopped',
  untitledTaskLabel: 'Untitled task',
  untitledOpportunityLabel: 'Untitled opportunity',
  untitledWorkflowLabel: 'Workflow run',
  taskCreatedDescription: (title: string) => `New task: ${title}`,
  taskAssignedDescription: (title: string) => `Assignment updated for ${title}`,
  taskUpdatedDescription: (title: string) => `Follow-up updated for ${title}`,
  opportunityCreatedDescription: (name: string) => `New opportunity: ${name}`,
  opportunityStageChangedDescription: (name: string, stage: string) =>
    `${name} moved to ${stage}`,
  opportunityUpdatedDescription: (name: string) =>
    `Deal details updated for ${name}`,
  workflowCompletedDescription: (name: string) =>
    `Completed workflow run: ${name}`,
  workflowFailedDescription: (name: string) => `Workflow run failed: ${name}`,
  workflowStoppedDescription: (name: string) => `Workflow run stopped: ${name}`,
};

const TOOL_CALL_LABELS = {
  approvalTitle: 'AI approval requested',
  inputRequestedTitle: 'AI input requested',
  approvalDescription: (toolLabel: string, summary: string) =>
    summary.length > 0 ? `${toolLabel}: ${summary}` : `Confirm ${toolLabel}`,
  inputRequestedDescription: 'FLOW AI is waiting for your input to continue.',
};

const makeMetadataItem = (nameSingular: string): EnrichedObjectMetadataItem =>
  ({
    id: `meta-${nameSingular}`,
    nameSingular,
    namePlural: `${nameSingular}s`,
  }) as unknown as EnrichedObjectMetadataItem;

describe('FLOW CRM live notification producers', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('maps task create/assignment and opportunity stage updates into safe notifications', () => {
    const taskAssigned = buildNotificationFromObjectRecordEvent({
      detail: {
        objectMetadataItem: makeMetadataItem('task'),
        operation: {
          type: 'create-one',
          createdRecord: {
            id: 'task-123',
            title: 'Call Acme CFO',
            assigneeId: 'member-1',
          },
        },
      },
      labels: RECORD_LABELS,
      workspaceId: 'ws-1',
      nowIso: '2026-11-28T12:00:00.000Z',
    });

    expect(taskAssigned).toMatchObject({
      id: 'crm-task-create-task-123',
      category: 'assignment',
      actionPath: '/object/task/task-123',
      workspaceId: 'ws-1',
      description: 'Assignment updated for Call Acme CFO',
    });

    const oppStageUpdated = buildNotificationFromObjectRecordEvent({
      detail: {
        objectMetadataItem: makeMetadataItem('opportunity'),
        operation: {
          type: 'update-one',
          result: {
            updateInput: {
              recordId: 'opp-456',
              updatedFields: [{ stage: 'PROPOSAL' }],
              updatedRecord: { id: 'opp-456', name: 'Acme Expansion' },
            },
          },
        },
      },
      labels: RECORD_LABELS,
      workspaceId: 'ws-1',
    });

    expect(oppStageUpdated).toMatchObject({
      category: 'opportunity_update',
      actionPath: '/object/opportunity/opp-456',
      description: 'Acme Expansion moved to PROPOSAL',
    });

    const ignoredObject = buildNotificationFromObjectRecordEvent({
      detail: {
        objectMetadataItem: makeMetadataItem('company'),
        operation: {
          type: 'create-one',
          createdRecord: { id: 'comp-1', name: 'Acme' },
        },
      },
      labels: RECORD_LABELS,
      workspaceId: 'ws-1',
    });

    expect(ignoredObject).toBeNull();

    const unsafeIdRecord = buildNotificationFromObjectRecordEvent({
      detail: {
        objectMetadataItem: makeMetadataItem('task'),
        operation: {
          type: 'create-one',
          createdRecord: {
            id: '../evil/path',
            title: 'Test',
          },
        },
      },
      labels: RECORD_LABELS,
      workspaceId: 'ws-1',
    });

    expect(unsafeIdRecord?.actionPath).toBeUndefined();

    const runningWorkflow = buildNotificationFromObjectRecordEvent({
      detail: {
        objectMetadataItem: makeMetadataItem('workflowRun'),
        operation: {
          type: 'update-one',
          result: {
            updateInput: {
              recordId: 'wfr-1',
              updatedFields: [{ status: 'RUNNING' }],
              updatedRecord: { id: 'wfr-1', name: 'Deal Sync' },
            },
          },
        },
      },
      labels: RECORD_LABELS,
      workspaceId: 'ws-1',
    });

    expect(runningWorkflow).toBeNull();

    const failedWorkflow = buildNotificationFromObjectRecordEvent({
      detail: {
        objectMetadataItem: makeMetadataItem('workflowRun'),
        operation: {
          type: 'update-one',
          result: {
            updateInput: {
              recordId: 'wfr-1',
              updatedFields: [{ status: 'FAILED' }],
              updatedRecord: { id: 'wfr-1', name: 'Deal Sync' },
            },
          },
        },
      },
      labels: RECORD_LABELS,
      workspaceId: 'ws-1',
    });

    expect(failedWorkflow).toMatchObject({
      id: 'crm-workflow-run-wfr-1-FAILED',
      category: 'workflow',
      title: 'Workflow run failed',
      description: 'Workflow run failed: Deal Sync',
      actionPath: '/object/workflowRun/wfr-1',
      workspaceId: 'ws-1',
    });
  });

  it('builds ai_confirmation notifications from pending AI approvals and asks', () => {
    const approval = buildNotificationFromPendingToolCall({
      pendingToolCall: {
        toolCallId: 'call-99',
        kind: 'toolCallApproval',
        isPostedByWorkflow: false,
        proposal: {
          toolName: 'update_opportunity',
          toolLabel: 'Update Opportunity',
          summary: 'Move Acme Expansion to Closed Won',
          arguments: {},
          template: 'recordUpdate',
        },
      },
      labels: TOOL_CALL_LABELS,
      threadId: 'thread-abc',
      workspaceId: 'ws-1',
    });

    expect(approval).toMatchObject({
      id: 'ai-approval-thread-abc-call-99',
      category: 'ai_confirmation',
      actionPath: '/chat/thread-abc',
      workspaceId: 'ws-1',
      description: 'Update Opportunity: Move Acme Expansion to Closed Won',
    });

    const question = buildNotificationFromPendingToolCall({
      pendingToolCall: {
        toolCallId: 'call-100',
        kind: 'question',
        question: {
          header: 'Owner',
          question: 'Assign to whom?',
          options: [{ label: 'Alice' }],
        },
      },
      labels: TOOL_CALL_LABELS,
      threadId: '../../unsafe',
      workspaceId: 'ws-1',
    });

    expect(question).toMatchObject({
      id: 'ai-input-active-call-100',
      category: 'ai_confirmation',
      actionPath: '/chat',
    });
  });

  it('listens to browser object-record events and stores scoped notifications', () => {
    const store = createStore();

    store.set(notificationsState.atom, []);
    store.set(currentWorkspaceState.atom, {
      id: 'ws-flow',
    } as never);

    render(
      <I18nProvider i18n={i18n}>
        <JotaiProvider store={store}>
          <NotificationEventsEffect />
        </JotaiProvider>
      </I18nProvider>,
    );

    const detail: ObjectRecordOperationBrowserEventDetail = {
      objectMetadataItem: makeMetadataItem('opportunity'),
      operation: {
        type: 'create-one',
        createdRecord: {
          id: 'opp-789',
          name: 'Q4 Platform Deal',
        },
      },
    };

    act(() => {
      window.dispatchEvent(
        new CustomEvent(OBJECT_RECORD_OPERATION_BROWSER_EVENT_NAME, {
          detail,
        }),
      );
    });

    const stored = store.get(notificationsState.atom);

    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({
      id: 'crm-opportunity-create-opp-789',
      category: 'opportunity_update',
      workspaceId: 'ws-flow',
      actionPath: '/object/opportunity/opp-789',
      isRead: false,
    });
  });
});
