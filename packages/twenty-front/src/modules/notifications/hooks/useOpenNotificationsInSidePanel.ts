import { useSidePanelMenu } from '@/side-panel/hooks/useSidePanelMenu';
import { isSidePanelOpenedState } from '@/side-panel/states/isSidePanelOpenedState';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { useLingui } from '@lingui/react/macro';
import { SidePanelPages } from 'twenty-shared/types';
import { IconBell } from 'twenty-ui/icon';
import { v4 } from 'uuid';

export const useOpenNotificationsInSidePanel = () => {
  const { t } = useLingui();
  const { navigateSidePanelMenu } = useSidePanelMenu();
  const isSidePanelOpened = useAtomStateValue(isSidePanelOpenedState);

  const openNotificationsPage = () => {
    navigateSidePanelMenu({
      page: SidePanelPages.Notifications,
      pageTitle: t`Notifications`,
      pageIcon: IconBell,
      pageId: v4(),
      resetNavigationStack: isSidePanelOpened,
    });
  };

  return {
    openNotificationsPage,
  };
};
