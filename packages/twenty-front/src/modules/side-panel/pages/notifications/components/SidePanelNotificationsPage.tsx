import { type KeyboardEvent } from 'react';
import { useNotifications } from '@/notifications/hooks/useNotifications';
import {
  type NotificationCategory,
  type NotificationFilterTab,
} from '@/notifications/types/NotificationItem';
import {
  formatNotificationTimestamp,
  isIsoNotificationTimestamp,
} from '@/notifications/utils/formatNotificationTimestamp';
import { isSafeInternalNotificationPath } from '@/notifications/utils/notificationFilters';
import { useSidePanelMenu } from '@/side-panel/hooks/useSidePanelMenu';
import { styled } from '@linaria/react';
import { useLingui } from '@lingui/react/macro';
import { useNavigate } from 'react-router-dom';
import {
  IconAlertTriangle,
  IconArrowUpRight,
  IconBell,
  IconBriefcase,
  IconCheck,
  IconCheckbox,
  IconChecks,
  IconSettingsAutomation,
  IconSparkles,
  IconTrash,
  IconUserPlus,
} from 'twenty-ui/icon';
import {
  Badge,
  Status,
  Tag,
  type TagColor,
} from 'twenty-ui/primitives/data-display';
import { Button } from 'twenty-ui/primitives/input';
import { LightIconButton } from 'twenty-ui/components/input';
import { themeCssVariables } from 'twenty-ui/theme';

const StyledContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${themeCssVariables.spacing[3]};
  padding: ${themeCssVariables.spacing[3]};
`;

const StyledToolbar = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: ${themeCssVariables.spacing[2]};
  justify-content: space-between;
`;

const StyledFilterRow = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: ${themeCssVariables.spacing[1]};
`;

const StyledNotificationList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${themeCssVariables.spacing[2]};
`;

const StyledNotificationCard = styled.div<{ isUnread: boolean }>`
  background: ${({ isUnread }) =>
    isUnread
      ? themeCssVariables.background.secondary
      : themeCssVariables.background.primary};
  border: 1px solid ${themeCssVariables.border.color.medium};
  border-radius: ${themeCssVariables.border.radius.md};
  display: flex;
  flex-direction: column;
  gap: ${themeCssVariables.spacing[2]};
  padding: ${themeCssVariables.spacing[3]};
`;

const StyledCardHeader = styled.div`
  align-items: center;
  display: flex;
  gap: ${themeCssVariables.spacing[2]};
  justify-content: space-between;
`;

const StyledMetaGroup = styled.div`
  align-items: center;
  display: flex;
  gap: ${themeCssVariables.spacing['1.5']};
  min-width: 0;
`;

const StyledCardActions = styled.div`
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: ${themeCssVariables.spacing[1]};
`;

const StyledTitle = styled.div`
  color: ${themeCssVariables.font.color.primary};
  font-size: ${themeCssVariables.font.size.md};
  font-weight: ${themeCssVariables.font.weight.medium};
`;

const StyledDescription = styled.div`
  color: ${themeCssVariables.font.color.secondary};
  font-size: ${themeCssVariables.font.size.sm};
  line-height: 1.45;
`;

const StyledFooterRow = styled.div`
  align-items: center;
  color: ${themeCssVariables.font.color.tertiary};
  display: flex;
  font-size: ${themeCssVariables.font.size.xs};
  gap: ${themeCssVariables.spacing[2]};
  justify-content: space-between;
`;

const StyledEmptyState = styled.div`
  align-items: center;
  border: 1px dashed ${themeCssVariables.border.color.medium};
  border-radius: ${themeCssVariables.border.radius.md};
  color: ${themeCssVariables.font.color.secondary};
  display: flex;
  flex-direction: column;
  gap: ${themeCssVariables.spacing[2]};
  padding: ${themeCssVariables.spacing[6]} ${themeCssVariables.spacing[4]};
  text-align: center;
`;

const CATEGORY_COLOR_BY_TYPE: Record<NotificationCategory, TagColor> = {
  task_reminder: 'orange',
  assignment: 'blue',
  opportunity_update: 'green',
  workflow: 'purple',
  ai_confirmation: 'yellow',
  system: 'gray',
};

export const SidePanelNotificationsPage = () => {
  const { t } = useLingui();
  const navigate = useNavigate();
  const { closeSidePanelMenu } = useSidePanelMenu();
  const {
    notifications,
    allNotificationsCount,
    unreadCount,
    activeFilter,
    setFilter,
    markAsRead,
    markAllAsRead,
    dismiss,
  } = useNotifications();

  const categoryLabels: Record<NotificationCategory, string> = {
    task_reminder: t`Task reminder`,
    assignment: t`Assignment`,
    opportunity_update: t`Pipeline`,
    workflow: t`Workflow`,
    ai_confirmation: t`AI approval`,
    system: t`System`,
  };

  const renderCategoryIcon = (category: NotificationCategory) => {
    switch (category) {
      case 'task_reminder':
        return <IconCheckbox size={12} />;
      case 'assignment':
        return <IconUserPlus size={12} />;
      case 'opportunity_update':
        return <IconBriefcase size={12} />;
      case 'workflow':
        return <IconSettingsAutomation size={12} />;
      case 'ai_confirmation':
        return <IconSparkles size={12} />;
      case 'system':
        return <IconAlertTriangle size={12} />;
    }
  };

  const filterOptions: Array<{ id: NotificationFilterTab; label: string }> = [
    { id: 'all', label: t`All` },
    { id: 'unread', label: t`Unread` },
    { id: 'task_reminder', label: t`Tasks` },
    { id: 'opportunity_update', label: t`Pipeline` },
    { id: 'workflow', label: t`Workflows` },
    { id: 'ai_confirmation', label: t`AI` },
  ];

  const handleFilterTabKeyDown = (
    event: KeyboardEvent<HTMLElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % filterOptions.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + filterOptions.length) % filterOptions.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = filterOptions.length - 1;
    }

    if (nextIndex === null) {
      return;
    }

    event.preventDefault();
    const nextOption = filterOptions[nextIndex];

    setFilter(nextOption.id);
    const nextTab =
      event.currentTarget.parentElement?.querySelector<HTMLElement>(
        `#notifications-tab-${nextOption.id}`,
      );

    nextTab?.focus();
  };

  const handleOpenAction = (id: string, actionPath: string) => {
    if (!isSafeInternalNotificationPath(actionPath)) {
      return;
    }

    markAsRead(id);
    closeSidePanelMenu();
    navigate(actionPath);
  };

  return (
    <StyledContainer>
      <StyledToolbar>
        <StyledFilterRow role="tablist" aria-label={t`Notification filters`}>
          {filterOptions.map((option, index) => (
            <Button
              key={option.id}
              id={`notifications-tab-${option.id}`}
              role="tab"
              aria-selected={activeFilter === option.id}
              aria-controls="notifications-tabpanel"
              tabIndex={activeFilter === option.id ? 0 : -1}
              size="sm"
              variant={activeFilter === option.id ? 'soft' : 'ghost'}
              color={activeFilter === option.id ? 'accent' : 'neutral'}
              onClick={() => setFilter(option.id)}
              onKeyDown={(event) => handleFilterTabKeyDown(event, index)}
            >
              {option.label}
              {option.id === 'unread' && unreadCount > 0 && (
                <Badge size="xs" color="accent" shape="pill">
                  {unreadCount}
                </Badge>
              )}
            </Button>
          ))}
        </StyledFilterRow>

        {unreadCount > 0 && (
          <Button
            size="sm"
            variant="outline"
            startIcon={<IconChecks size={14} />}
            onClick={markAllAsRead}
          >
            {t`Mark all read`}
          </Button>
        )}
      </StyledToolbar>

      <div
        id="notifications-tabpanel"
        role="tabpanel"
        aria-labelledby={`notifications-tab-${activeFilter}`}
      >
        {notifications.length === 0 ? (
          <StyledEmptyState>
            <IconBell size={20} />
            <StyledTitle>
              {allNotificationsCount === 0
                ? t`You're all caught up`
                : t`No notifications in this view`}
            </StyledTitle>
            <StyledDescription>
              {allNotificationsCount === 0
                ? t`Task reminders, record assignments, pipeline changes, workflow alerts, and AI approval requests appear here.`
                : t`Try switching filters to view other workspace activity.`}
            </StyledDescription>
          </StyledEmptyState>
        ) : (
          <StyledNotificationList
            role="list"
            aria-label={t`Workspace notifications`}
          >
            {notifications.map((item) => (
              <StyledNotificationCard
                key={item.id}
                role="listitem"
                isUnread={!item.isRead}
              >
                <StyledCardHeader>
                  <StyledMetaGroup>
                    {!item.isRead && <Status color="blue" />}
                    <Tag
                      color={CATEGORY_COLOR_BY_TYPE[item.category]}
                      startIcon={renderCategoryIcon(item.category)}
                    >
                      {categoryLabels[item.category]}
                    </Tag>
                  </StyledMetaGroup>
                  <StyledCardActions>
                    {!item.isRead && (
                      <LightIconButton
                        size="sm"
                        aria-label={t`Mark as read`}
                        onClick={() => markAsRead(item.id)}
                      >
                        <IconCheck />
                      </LightIconButton>
                    )}
                    <LightIconButton
                      size="sm"
                      aria-label={t`Dismiss notification`}
                      onClick={() => dismiss(item.id)}
                    >
                      <IconTrash />
                    </LightIconButton>
                  </StyledCardActions>
                </StyledCardHeader>

                <StyledTitle>{item.title}</StyledTitle>
                <StyledDescription>{item.description}</StyledDescription>

                <StyledFooterRow>
                  <span>
                    {item.actorName ? `${item.actorName} · ` : null}
                    {isIsoNotificationTimestamp(item.createdAt) ? (
                      <time dateTime={item.createdAt}>
                        {formatNotificationTimestamp(item.createdAt)}
                      </time>
                    ) : (
                      item.createdAt
                    )}
                  </span>
                  {isSafeInternalNotificationPath(item.actionPath) && (
                    <Button
                      size="sm"
                      variant="ghost"
                      endIcon={<IconArrowUpRight size={14} />}
                      onClick={() =>
                        handleOpenAction(item.id, item.actionPath as string)
                      }
                    >
                      {t`Open`}
                    </Button>
                  )}
                </StyledFooterRow>
              </StyledNotificationCard>
            ))}
          </StyledNotificationList>
        )}
      </div>
    </StyledContainer>
  );
};
