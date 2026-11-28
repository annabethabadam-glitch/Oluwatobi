import { type NotificationItem } from '@/notifications/types/NotificationItem';
import { isValidNotificationArray } from '@/notifications/utils/notificationFilters';
import { createAtomState } from '@/ui/utilities/state/jotai/utils/createAtomState';

export const NOTIFICATIONS_STORAGE_KEY = 'notifications/notificationsState';

export const notificationsState = createAtomState<NotificationItem[]>({
  key: NOTIFICATIONS_STORAGE_KEY,
  defaultValue: [],
  useLocalStorage: true,
  localStorageOptions: { getOnInit: true },
  validateInitFn: isValidNotificationArray,
});
