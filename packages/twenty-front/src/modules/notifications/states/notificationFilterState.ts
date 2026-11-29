import { type NotificationFilterTab } from '@/notifications/types/NotificationItem';
import { createAtomState } from '@/ui/utilities/state/jotai/utils/createAtomState';

export const notificationFilterState = createAtomState<NotificationFilterTab>({
  key: 'notifications/notificationFilterState',
  defaultValue: 'all',
});
