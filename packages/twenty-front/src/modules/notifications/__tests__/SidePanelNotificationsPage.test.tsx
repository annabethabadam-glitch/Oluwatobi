import { i18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import { fireEvent, render, screen } from '@testing-library/react';
import { createStore, Provider as JotaiProvider } from 'jotai';
import { MemoryRouter } from 'react-router-dom';

import { currentWorkspaceState } from '@/auth/states/currentWorkspaceState';
import { notificationFilterState } from '@/notifications/states/notificationFilterState';
import {
  NOTIFICATIONS_STORAGE_KEY,
  notificationsState,
} from '@/notifications/states/notificationsState';
import { SidePanelNotificationsPage } from '@/side-panel/pages/notifications/components/SidePanelNotificationsPage';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

i18n.load('en', {});
i18n.activate('en');

describe('SidePanelNotificationsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    mockNavigate.mockClear();
  });

  it('renders empty state when workspace has no notifications', () => {
    const store = createStore();

    store.set(notificationsState.atom, []);
    store.set(notificationFilterState.atom, 'all');

    render(
      <I18nProvider i18n={i18n}>
        <JotaiProvider store={store}>
          <MemoryRouter>
            <SidePanelNotificationsPage />
          </MemoryRouter>
        </JotaiProvider>
      </I18nProvider>,
    );

    expect(screen.getByText("You're all caught up")).toBeInTheDocument();
  });

  it('filters notifications, marks items read, navigates safe internal paths, and dismisses items', () => {
    const store = createStore();

    store.set(notificationFilterState.atom, 'all');
    store.set(notificationsState.atom, [
      {
        id: 'n-task',
        category: 'task_reminder',
        title: 'Call Globex VP',
        description: 'Follow-up task overdue by 1 day',
        createdAt: '2h ago',
        isRead: false,
        actionPath: '/objects/tasks',
      },
      {
        id: 'n-ai',
        category: 'ai_confirmation',
        title: 'Confirm bulk stage update',
        description: 'Sales Assistant proposed updating 4 opportunities',
        createdAt: '5m ago',
        isRead: true,
        actionPath: '//unsafe.example/redirect',
      },
    ]);

    render(
      <I18nProvider i18n={i18n}>
        <JotaiProvider store={store}>
          <MemoryRouter>
            <SidePanelNotificationsPage />
          </MemoryRouter>
        </JotaiProvider>
      </I18nProvider>,
    );

    expect(screen.getByText('Call Globex VP')).toBeInTheDocument();
    expect(screen.getByText('Confirm bulk stage update')).toBeInTheDocument();

    // Unsafe external protocol-relative URL must not show an Open button
    expect(screen.getAllByRole('button', { name: 'Open' })).toHaveLength(1);

    // Filter to AI approvals
    const aiTab = screen.getByRole('tab', { name: 'AI' });

    fireEvent.click(aiTab);
    expect(aiTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toBeInTheDocument();
    expect(screen.queryByText('Call Globex VP')).not.toBeInTheDocument();
    expect(screen.getByText('Confirm bulk stage update')).toBeInTheDocument();

    // Keyboard navigation from AI wraps back to All via ArrowRight
    fireEvent.keyDown(aiTab, { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'All' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(mockNavigate).toHaveBeenCalledWith('/objects/tasks');
    expect(store.get(notificationsState.atom)[0].isRead).toBe(true);

    // Dismiss the AI notification
    const dismissButtons = screen.getAllByRole('button', {
      name: 'Dismiss notification',
    });

    fireEvent.click(dismissButtons[1]);
    expect(
      screen.queryByText('Confirm bulk stage update'),
    ).not.toBeInTheDocument();
  });

  it('hydrates valid notifications from localStorage and ignores malformed persisted data', () => {
    localStorage.setItem(
      NOTIFICATIONS_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'persisted-1',
          category: 'opportunity_update',
          title: 'Acme deal moved to Proposal',
          description: 'Stage updated by owner',
          createdAt: 'Just now',
          isRead: false,
          actionPath: '/objects/opportunities',
        },
      ]),
    );

    const validStore = createStore();
    validStore.set(notificationFilterState.atom, 'all');

    const { unmount } = render(
      <I18nProvider i18n={i18n}>
        <JotaiProvider store={validStore}>
          <MemoryRouter>
            <SidePanelNotificationsPage />
          </MemoryRouter>
        </JotaiProvider>
      </I18nProvider>,
    );

    expect(screen.getByText('Acme deal moved to Proposal')).toBeInTheDocument();
    unmount();

    localStorage.setItem(
      NOTIFICATIONS_STORAGE_KEY,
      JSON.stringify([{ id: 123, invalid: true }]),
    );

    const invalidStore = createStore();
    invalidStore.set(notificationFilterState.atom, 'all');

    render(
      <I18nProvider i18n={i18n}>
        <JotaiProvider store={invalidStore}>
          <MemoryRouter>
            <SidePanelNotificationsPage />
          </MemoryRouter>
        </JotaiProvider>
      </I18nProvider>,
    );

    expect(screen.getByText("You're all caught up")).toBeInTheDocument();
  });

  it('isolates notifications strictly by currentWorkspaceState', () => {
    const store = createStore();

    store.set(currentWorkspaceState.atom, { id: 'ws-a' } as never);
    store.set(notificationFilterState.atom, 'all');
    store.set(notificationsState.atom, [
      {
        id: 'ws-a-item',
        workspaceId: 'ws-a',
        category: 'task_reminder',
        title: 'Workspace A Reminder',
        description: 'Visible in A',
        createdAt: 'Just now',
        isRead: false,
      },
      {
        id: 'ws-b-item',
        workspaceId: 'ws-b',
        category: 'task_reminder',
        title: 'Workspace B Secret',
        description: 'Must stay hidden in A',
        createdAt: 'Just now',
        isRead: false,
      },
    ]);

    render(
      <I18nProvider i18n={i18n}>
        <JotaiProvider store={store}>
          <MemoryRouter>
            <SidePanelNotificationsPage />
          </MemoryRouter>
        </JotaiProvider>
      </I18nProvider>,
    );

    expect(screen.getByText('Workspace A Reminder')).toBeInTheDocument();
    expect(screen.queryByText('Workspace B Secret')).not.toBeInTheDocument();
  });

  it('formats ISO timestamps semantically with <time> and supports ArrowLeft/Home/End tab keys', () => {
    const store = createStore();
    const isoTime = '2026-11-28T19:15:00.000Z';

    store.set(currentWorkspaceState.atom, { id: 'ws-a' } as never);
    store.set(notificationFilterState.atom, 'all');
    store.set(notificationsState.atom, [
      {
        id: 'wf-1',
        workspaceId: 'ws-a',
        category: 'workflow',
        title: 'Workflow run completed',
        description: 'Completed workflow run: Lead Routing',
        createdAt: isoTime,
        isRead: false,
      },
    ]);

    const { container } = render(
      <I18nProvider i18n={i18n}>
        <JotaiProvider store={store}>
          <MemoryRouter>
            <SidePanelNotificationsPage />
          </MemoryRouter>
        </JotaiProvider>
      </I18nProvider>,
    );

    const timeEl = container.querySelector('time');

    expect(timeEl).not.toBeNull();
    expect(timeEl).toHaveAttribute('dateTime', isoTime);
    expect(timeEl?.textContent).not.toBe(isoTime);

    const allTab = screen.getByRole('tab', { name: 'All' });

    fireEvent.keyDown(allTab, { key: 'End' });
    expect(screen.getByRole('tab', { name: 'AI' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    fireEvent.keyDown(screen.getByRole('tab', { name: 'AI' }), {
      key: 'ArrowLeft',
    });
    expect(screen.getByRole('tab', { name: 'Workflows' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByText('Workflow run completed')).toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Workflows' }), {
      key: 'Home',
    });
    expect(screen.getByRole('tab', { name: 'All' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });
});
