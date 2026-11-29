import { currentWorkspaceState } from '@/auth/states/currentWorkspaceState';
import { notificationFilterState } from '@/notifications/states/notificationFilterState';
import { notificationsState } from '@/notifications/states/notificationsState';
import {
  type NotificationFilterTab,
  type NotificationItem,
} from '@/notifications/types/NotificationItem';
import {
  countUnreadNotifications,
  dismissNotification,
  filterNotifications,
  isSafeInternalNotificationPath,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  prependNotification,
} from '@/notifications/utils/notificationFilters';
import { useAtomState } from '@/ui/utilities/state/jotai/hooks/useAtomState';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { useCallback, useMemo } from 'react';

export const useNotifications = () => {
  const [notifications, setNotifications] = useAtomState(notificationsState);
  const [notificationFilter, setNotificationFilter] = useAtomState(
    notificationFilterState,
  );
  const currentWorkspace = useAtomStateValue(currentWorkspaceState);
  const workspaceId = currentWorkspace?.id ?? null;

  const filteredNotifications = useMemo(
    () =>
      filterNotifications({
        notifications,
        filter: notificationFilter,
        workspaceId,
      }),
    [notificationFilter, notifications, workspaceId],
  );

  const allWorkspaceNotifications = useMemo(
    () =>
      filterNotifications({
        notifications,
        filter: 'all',
        workspaceId,
      }),
    [notifications, workspaceId],
  );

  const unreadCount = useMemo(
    () => countUnreadNotifications({ notifications, workspaceId }),
    [notifications, workspaceId],
  );

  const markAsRead = useCallback(
    (notificationId: string) => {
      setNotifications((previous) =>
        markNotificationAsRead(previous, notificationId, workspaceId),
      );
    },
    [setNotifications, workspaceId],
  );

  const markAllAsRead = useCallback(() => {
    setNotifications((previous) =>
      markAllNotificationsAsRead({ notifications: previous, workspaceId }),
    );
  }, [setNotifications, workspaceId]);

  const dismiss = useCallback(
    (notificationId: string) => {
      setNotifications((previous) =>
        dismissNotification(previous, notificationId, workspaceId),
      );
    },
    [setNotifications, workspaceId],
  );

  const addNotification = useCallback(
    (notification: NotificationItem) => {
      if (
        notification.id.trim().length === 0 ||
        notification.title.trim().length === 0
      ) {
        return;
      }

      setNotifications((previous) =>
        prependNotification(previous, {
          ...notification,
          id: notification.id.trim().slice(0, 240),
          title: notification.title.trim().slice(0, 240),
          description: notification.description.slice(0, 240),
          actionPath: isSafeInternalNotificationPath(notification.actionPath)
            ? notification.actionPath.slice(0, 240)
            : undefined,
          workspaceId: notification.workspaceId ?? workspaceId ?? undefined,
        }),
      );
    },
    [setNotifications, workspaceId],
  );

  const setFilter = useCallback(
    (nextFilter: NotificationFilterTab) => {
      setNotificationFilter(nextFilter);
    },
    [setNotificationFilter],
  );

  return {
    notifications: filteredNotifications,
    allNotificationsCount: allWorkspaceNotifications.length,
    unreadCount,
    activeFilter: notificationFilter,
    setFilter,
    markAsRead,
    markAllAsRead,
    dismiss,
    addNotification,
  };
};
