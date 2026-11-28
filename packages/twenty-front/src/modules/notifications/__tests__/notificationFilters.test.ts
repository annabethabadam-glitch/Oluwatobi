import { type NotificationItem } from '@/notifications/types/NotificationItem';
import {
  countUnreadNotifications,
  dismissNotification,
  filterNotifications,
  isSafeInternalNotificationPath,
  isValidNotificationArray,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  prependNotification,
} from '@/notifications/utils/notificationFilters';

const makeNotification = (
  overrides: Partial<NotificationItem>,
): NotificationItem => ({
  id: 'notif-1',
  workspaceId: 'ws-1',
  category: 'task_reminder',
  title: 'Follow up with Acme',
  description: 'Due today at 5:00 PM',
  createdAt: 'Just now',
  isRead: false,
  ...overrides,
});

describe('notificationFilters', () => {
  it('filters notifications by workspace, read state, and category', () => {
    const items: NotificationItem[] = [
      makeNotification({ id: '1', workspaceId: 'ws-1', isRead: false }),
      makeNotification({
        id: '2',
        workspaceId: 'ws-1',
        category: 'ai_confirmation',
        isRead: true,
      }),
      makeNotification({
        id: '3',
        workspaceId: 'ws-2',
        category: 'task_reminder',
        isRead: false,
      }),
      makeNotification({
        id: '4',
        workspaceId: undefined,
        category: 'task_reminder',
        isRead: false,
      }),
    ];

    expect(
      filterNotifications({
        notifications: items,
        filter: 'all',
        workspaceId: 'ws-1',
      }).map((item) => item.id),
    ).toEqual(['1', '2']);

    // When workspaceId is null/unauthenticated, workspace-scoped items must never leak
    expect(
      filterNotifications({
        notifications: items,
        filter: 'all',
        workspaceId: null,
      }).map((item) => item.id),
    ).toEqual(['4']);

    expect(
      filterNotifications({
        notifications: items,
        filter: 'unread',
        workspaceId: 'ws-1',
      }).map((item) => item.id),
    ).toEqual(['1']);

    expect(
      filterNotifications({
        notifications: items,
        filter: 'ai_confirmation',
        workspaceId: 'ws-1',
      }).map((item) => item.id),
    ).toEqual(['2']);

    expect(
      countUnreadNotifications({ notifications: items, workspaceId: 'ws-1' }),
    ).toBe(1);
  });

  it('marks single and workspace notifications as read, dismisses, prevents cross-workspace mutation, and deduplicates prepends', () => {
    const items: NotificationItem[] = [
      makeNotification({ id: '1', workspaceId: 'ws-1', isRead: false }),
      makeNotification({ id: '2', workspaceId: 'ws-2', isRead: false }),
    ];

    expect(markNotificationAsRead(items, '1', 'ws-1')[0].isRead).toBe(true);
    // Attempting to mutate ws-2 item from ws-1 leaves it untouched
    expect(markNotificationAsRead(items, '2', 'ws-1')[1].isRead).toBe(false);
    expect(dismissNotification(items, '2', 'ws-1')).toHaveLength(2);

    const markedWs1 = markAllNotificationsAsRead({
      notifications: items,
      workspaceId: 'ws-1',
    });

    expect(markedWs1[0].isRead).toBe(true);
    expect(markedWs1[1].isRead).toBe(false);

    expect(
      dismissNotification(items, '1', 'ws-1').map((item) => item.id),
    ).toEqual(['2']);

    const updated = prependNotification(
      items,
      makeNotification({ id: '1', title: 'Updated reminder' }),
    );

    expect(updated).toHaveLength(2);
    expect(updated[0].title).toBe('Updated reminder');
  });

  it('validates internal action paths safely and blocks backslash/control-char tricks', () => {
    expect(isSafeInternalNotificationPath('/objects/opportunities')).toBe(true);
    expect(isSafeInternalNotificationPath('//evil.example/phish')).toBe(false);
    expect(isSafeInternalNotificationPath('///evil.example/phish')).toBe(false);
    expect(isSafeInternalNotificationPath('/\\evil.example')).toBe(false);
    expect(isSafeInternalNotificationPath('/objects\nLocation: evil')).toBe(
      false,
    );
    expect(isSafeInternalNotificationPath('https://evil.example')).toBe(false);
    expect(isSafeInternalNotificationPath('javascript:alert(1)')).toBe(false);
    expect(isSafeInternalNotificationPath(undefined)).toBe(false);
  });

  it('validates stored notification arrays and rejects malformed or unsafe payloads', () => {
    expect(
      isValidNotificationArray([
        makeNotification({
          id: 'ok-1',
          actionPath: '/objects/tasks',
        }),
      ]),
    ).toBe(true);

    expect(
      isValidNotificationArray([
        makeNotification({
          id: '',
        }),
      ]),
    ).toBe(false);

    expect(
      isValidNotificationArray(
        Array.from({ length: 201 }, (_, idx) =>
          makeNotification({ id: `n-${idx}` }),
        ),
      ),
    ).toBe(false);

    expect(
      isValidNotificationArray([
        makeNotification({
          id: 'bad-category',
          category: 'unknown' as NotificationItem['category'],
        }),
      ]),
    ).toBe(false);

    expect(
      isValidNotificationArray([
        makeNotification({
          id: 'bad-action-type',
          actionPath: 123 as unknown as string,
        }),
      ]),
    ).toBe(false);

    expect(isValidNotificationArray([{ id: 'incomplete' }])).toBe(false);
    expect(isValidNotificationArray('not-an-array')).toBe(false);
  });

  it('caps prepended notifications at 200 items so storage stays valid', () => {
    const existing = Array.from({ length: 200 }, (_, index) =>
      makeNotification({ id: `old-${index}` }),
    );
    const updated = prependNotification(
      existing,
      makeNotification({ id: 'newest', title: 'Newest event' }),
    );

    expect(updated).toHaveLength(200);
    expect(updated[0].id).toBe('newest');
    expect(updated[updated.length - 1].id).toBe('old-198');
    expect(isValidNotificationArray(updated)).toBe(true);
  });
});
