export type NotificationCategory =
  | 'task_reminder'
  | 'assignment'
  | 'opportunity_update'
  | 'workflow'
  | 'ai_confirmation'
  | 'system';

export type NotificationFilterTab = 'all' | 'unread' | NotificationCategory;

export type NotificationItem = {
  id: string;
  workspaceId?: string;
  category: NotificationCategory;
  title: string;
  description: string;
  createdAt: string;
  isRead: boolean;
  actionPath?: string;
  actorName?: string;
};
