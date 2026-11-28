import {
  type NotificationFilterTab,
  type NotificationItem,
} from '@/notifications/types/NotificationItem';

const MAX_STORED_NOTIFICATIONS = 200;
const MAX_NOTIFICATION_TEXT_LENGTH = 2000;

const doesNotificationMatchWorkspace = (
  item: NotificationItem,
  workspaceId?: string | null,
): boolean => {
  if (typeof workspaceId === 'string' && workspaceId.trim().length > 0) {
    return item.workspaceId === workspaceId;
  }

  return !item.workspaceId;
};

export const filterNotifications = ({
  notifications,
  filter,
  workspaceId,
}: {
  notifications: NotificationItem[];
  filter: NotificationFilterTab;
  workspaceId?: string | null;
}): NotificationItem[] => {
  const workspaceScoped = notifications.filter((item) =>
    doesNotificationMatchWorkspace(item, workspaceId),
  );

  if (filter === 'all') {
    return workspaceScoped;
  }

  if (filter === 'unread') {
    return workspaceScoped.filter((item) => !item.isRead);
  }

  return workspaceScoped.filter((item) => item.category === filter);
};

export const countUnreadNotifications = ({
  notifications,
  workspaceId,
}: {
  notifications: NotificationItem[];
  workspaceId?: string | null;
}): number =>
  filterNotifications({ notifications, filter: 'unread', workspaceId }).length;

export const markNotificationAsRead = (
  notifications: NotificationItem[],
  notificationId: string,
  workspaceId?: string | null,
): NotificationItem[] =>
  notifications.map((item) => {
    if (item.id !== notificationId) {
      return item;
    }

    if (
      workspaceId !== undefined &&
      !doesNotificationMatchWorkspace(item, workspaceId)
    ) {
      return item;
    }

    return { ...item, isRead: true };
  });

export const markAllNotificationsAsRead = ({
  notifications,
  workspaceId,
}: {
  notifications: NotificationItem[];
  workspaceId?: string | null;
}): NotificationItem[] =>
  notifications.map((item) =>
    doesNotificationMatchWorkspace(item, workspaceId)
      ? { ...item, isRead: true }
      : item,
  );

export const dismissNotification = (
  notifications: NotificationItem[],
  notificationId: string,
  workspaceId?: string | null,
): NotificationItem[] =>
  notifications.filter((item) => {
    if (item.id !== notificationId) {
      return true;
    }

    if (
      workspaceId !== undefined &&
      !doesNotificationMatchWorkspace(item, workspaceId)
    ) {
      return true;
    }

    return false;
  });

export const prependNotification = (
  notifications: NotificationItem[],
  nextItem: NotificationItem,
): NotificationItem[] =>
  [
    nextItem,
    ...notifications.filter((existing) => existing.id !== nextItem.id),
  ].slice(0, MAX_STORED_NOTIFICATIONS);

export const isSafeInternalNotificationPath = (
  actionPath: string | undefined,
): actionPath is string => {
  if (typeof actionPath !== 'string' || actionPath.length === 0) {
    return false;
  }

  if (
    !actionPath.startsWith('/') ||
    actionPath.startsWith('//') ||
    actionPath.includes('\\') ||
    /[\u0000-\u001F\u007F]/.test(actionPath)
  ) {
    return false;
  }

  try {
    const parsed = new URL(actionPath, 'https://flow.local');

    return (
      parsed.origin === 'https://flow.local' &&
      parsed.pathname.startsWith('/') &&
      parsed.username === '' &&
      parsed.password === ''
    );
  } catch {
    return false;
  }
};

const VALID_NOTIFICATION_CATEGORIES = new Set([
  'task_reminder',
  'assignment',
  'opportunity_update',
  'workflow',
  'ai_confirmation',
  'system',
]);

export const isValidNotificationArray = (
  value: unknown,
): value is NotificationItem[] => {
  if (!Array.isArray(value) || value.length > MAX_STORED_NOTIFICATIONS) {
    return false;
  }

  return value.every((item) => {
    if (typeof item !== 'object' || item === null) {
      return false;
    }

    const candidate = item as Record<string, unknown>;

    return (
      typeof candidate.id === 'string' &&
      candidate.id.trim().length > 0 &&
      candidate.id.length <= MAX_NOTIFICATION_TEXT_LENGTH &&
      typeof candidate.title === 'string' &&
      candidate.title.trim().length > 0 &&
      candidate.title.length <= MAX_NOTIFICATION_TEXT_LENGTH &&
      typeof candidate.description === 'string' &&
      candidate.description.length <= MAX_NOTIFICATION_TEXT_LENGTH &&
      typeof candidate.createdAt === 'string' &&
      candidate.createdAt.length <= MAX_NOTIFICATION_TEXT_LENGTH &&
      typeof candidate.isRead === 'boolean' &&
      typeof candidate.category === 'string' &&
      VALID_NOTIFICATION_CATEGORIES.has(candidate.category) &&
      (candidate.workspaceId === undefined ||
        (typeof candidate.workspaceId === 'string' &&
          candidate.workspaceId.trim().length > 0 &&
          candidate.workspaceId.length <= MAX_NOTIFICATION_TEXT_LENGTH)) &&
      (candidate.actorName === undefined ||
        (typeof candidate.actorName === 'string' &&
          candidate.actorName.length <= MAX_NOTIFICATION_TEXT_LENGTH)) &&
      (candidate.actionPath === undefined ||
        (typeof candidate.actionPath === 'string' &&
          candidate.actionPath.length <= MAX_NOTIFICATION_TEXT_LENGTH))
    );
  });
};
