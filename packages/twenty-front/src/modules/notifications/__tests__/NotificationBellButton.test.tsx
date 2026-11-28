import { i18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import { fireEvent, render, screen } from '@testing-library/react';
import { createStore, Provider as JotaiProvider } from 'jotai';
import { MemoryRouter } from 'react-router-dom';
import { SidePanelPages } from 'twenty-shared/types';

import { NotificationBellButton } from '@/notifications/components/NotificationBellButton';
import { notificationsState } from '@/notifications/states/notificationsState';
import { isSidePanelOpenedState } from '@/side-panel/states/isSidePanelOpenedState';
import { sidePanelNavigationStackState } from '@/side-panel/states/sidePanelNavigationStackState';

i18n.load('en', {});
i18n.activate('en');

describe('NotificationBellButton', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('displays unread count badge and opens Notifications in the Side Panel', () => {
    const store = createStore();

    store.set(notificationsState.atom, [
      {
        id: 'n1',
        category: 'task_reminder',
        title: 'Task due today',
        description: 'Call Acme procurement',
        createdAt: '5m ago',
        isRead: false,
      },
      {
        id: 'n2',
        category: 'workflow',
        title: 'Workflow ran',
        description: 'Lead assigned',
        createdAt: '10m ago',
        isRead: true,
      },
    ]);

    render(
      <I18nProvider i18n={i18n}>
        <JotaiProvider store={store}>
          <MemoryRouter>
            <NotificationBellButton />
          </MemoryRouter>
        </JotaiProvider>
      </I18nProvider>,
    );

    const button = screen.getByRole('button', {
      name: 'Notifications (1 unread)',
    });

    expect(screen.getByText('1')).toBeInTheDocument();

    fireEvent.click(button);

    expect(store.get(isSidePanelOpenedState.atom)).toBe(true);
    expect(store.get(sidePanelNavigationStackState.atom).at(-1)?.page).toBe(
      SidePanelPages.Notifications,
    );
  });

  it('hides unread badge when all notifications are read', () => {
    const store = createStore();

    store.set(notificationsState.atom, []);

    render(
      <I18nProvider i18n={i18n}>
        <JotaiProvider store={store}>
          <MemoryRouter>
            <NotificationBellButton />
          </MemoryRouter>
        </JotaiProvider>
      </I18nProvider>,
    );

    expect(
      screen.getByRole('button', { name: 'Notifications' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('1')).not.toBeInTheDocument();
  });
});
