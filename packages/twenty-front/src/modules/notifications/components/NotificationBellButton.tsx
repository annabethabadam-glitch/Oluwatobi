import { useNotifications } from '@/notifications/hooks/useNotifications';
import { useOpenNotificationsInSidePanel } from '@/notifications/hooks/useOpenNotificationsInSidePanel';
import { styled } from '@linaria/react';
import { useLingui } from '@lingui/react/macro';
import { doNotTranslate } from 'twenty-shared/i18n';
import { LightIconButton } from 'twenty-ui/components/input';
import { IconBell } from 'twenty-ui/icon';
import { Badge } from 'twenty-ui/primitives/data-display';
import { themeCssVariables } from 'twenty-ui/theme';

const StyledBellWrapper = styled.div`
  align-items: center;
  display: inline-flex;
  position: relative;
`;

const StyledUnreadBadgeContainer = styled.div`
  pointer-events: none;
  position: absolute;
  right: -${themeCssVariables.spacing['0.5']};
  top: -${themeCssVariables.spacing['0.5']};
`;

type NotificationBellButtonProps = {
  size?: 'sm' | 'md';
};

export const NotificationBellButton = ({
  size = 'sm',
}: NotificationBellButtonProps) => {
  const { t } = useLingui();
  const { unreadCount } = useNotifications();
  const { openNotificationsPage } = useOpenNotificationsInSidePanel();

  const ariaLabel =
    unreadCount > 0
      ? t`Notifications (${unreadCount} unread)`
      : t`Notifications`;

  return (
    <StyledBellWrapper>
      <LightIconButton
        emphasis="standard"
        size={size}
        onClick={openNotificationsPage}
        aria-label={ariaLabel}
      >
        <IconBell />
      </LightIconButton>
      {unreadCount > 0 && (
        <StyledUnreadBadgeContainer>
          <Badge size="xs" color="accent" shape="pill">
            {unreadCount > 99 ? doNotTranslate('99+') : unreadCount}
          </Badge>
        </StyledUnreadBadgeContainer>
      )}
    </StyledBellWrapper>
  );
};
