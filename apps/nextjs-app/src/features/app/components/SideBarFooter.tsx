// import { useSession } from '@teable/sdk';
import {
  Button,
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@teable/ui-lib/shadcn';
import Image from 'next/image';
import React from 'react';
// import { NotificationsManage } from '@/features/app/components/notifications/NotificationsManage';
// import { UserAvatar } from '@/features/app/components/user/UserAvatar';
// import { DuplicateBaseModal } from '../blocks/base/duplicate/DuplicateBaseModal';
// import { TemplateCreateBaseModal } from '../blocks/base/duplicate/TemplateCreateBaseModal';
// import { SpaceSubscriptionModal } from '../blocks/billing/SpaceSubscriptionModal';
import { useSidebarContext } from '../components/sidebar/Sidebar';
// import { SettingDialog } from './setting/SettingDialog';
// import { UserNav } from './user/UserNav';

export const SideBarFooter: React.FC = () => {
  // const { user } = useSession();
  const { toggleSidebar } = useSidebarContext();

  return (
    <div className="m-2 flex flex-col items-center gap-1">
      <div className="flex w-full justify-between">
        {/* <UserNav>
          <Button variant="ghost" size={'xs'} className="w-full justify-start text-sm font-normal">
            <UserAvatar user={user} />
            {user.name}
          </Button>
        </UserNav>
        <SettingDialog />
        <DuplicateBaseModal />
        <TemplateCreateBaseModal />
        <SpaceSubscriptionModal />
        <NotificationsManage /> */}
      </div>
      <div className="flex w-full justify-end">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                className="w-6 shrink-0 px-0"
                variant="ghost"
                size="xs"
                onClick={toggleSidebar}
              >
                <Image
                  src={'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/sidebar-collapse.svg'}
                  alt="back"
                  width={14}
                  height={14}
                  className="size-[14px]"
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent hideWhenDetached={true}>
              <p>折叠侧边栏 ⌘+B</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
};
