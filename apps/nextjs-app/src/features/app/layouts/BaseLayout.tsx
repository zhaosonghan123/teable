import type { DehydratedState } from '@tanstack/react-query';
import type { ITableVo } from '@teable/openapi';
import { NotificationProvider, SessionProvider } from '@teable/sdk';
import type { IUser } from '@teable/sdk';
import { AnchorContext, AppProvider, BaseProvider, TableProvider } from '@teable/sdk/context';
import { cn } from '@teable/ui-lib/shadcn';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import React, { Fragment, useState } from 'react';
import { AppLayout } from '@/features/app/layouts';
import { BaseSideBar } from '../blocks/base/base-side-bar/BaseSideBar';
import { BaseSidebarHeaderLeft } from '../blocks/base/base-side-bar/BaseSidebarHeaderLeft';
import { BasePermissionListener } from '../blocks/base/BasePermissionListener';
import { UsageLimitModal } from '../components/billing/UsageLimitModal';
import { Sidebar, SidebarContext } from '../components/sidebar/Sidebar';
import { SideBarFooter } from '../components/SideBarFooter';
import { useSdkLocale } from '../hooks/useSdkLocale';

export const BaseLayout: React.FC<{
  children: React.ReactNode;
  tableServerData: ITableVo[];
  dehydratedState?: DehydratedState;
  user?: IUser;
}> = ({ children, tableServerData, user, dehydratedState }) => {
  const router = useRouter();
  const { baseId, tableId, viewId } = router.query;
  const sdkLocale = useSdkLocale();
  const { i18n } = useTranslation();

  const [leftVisible, setLeftVisible] = useState(true);
  const toggleSidebar = () => setLeftVisible(!leftVisible);

  return (
    <AppLayout>
      <AppProvider lang={i18n.language} locale={sdkLocale} dehydratedState={dehydratedState}>
        <SessionProvider user={user}>
          <NotificationProvider>
            <AnchorContext.Provider
              value={{
                baseId: baseId as string,
                tableId: tableId as string,
                viewId: viewId as string,
              }}
            >
              <BaseProvider>
                <BasePermissionListener />
                <TableProvider serverData={tableServerData}>
                  <SidebarContext.Provider value={{ leftVisible, toggleSidebar }}>
                    <div
                      id="portal"
                      className="relative flex h-screen w-full items-start overflow-hidden"
                      onContextMenu={(e) => e.preventDefault()}
                    >
                      <div className="flex size-full rounded-lg bg-[linear-gradient(88deg,#F6F9FF_15.56%,#E8F1FF_99.31%)]">
                        <div
                          className={cn('ml-4 my-4 rounded-lg overflow-hidden', {
                            'ml-0 mt-0': !leftVisible,
                          })}
                        >
                          <Sidebar
                            headerLeft={<BaseSidebarHeaderLeft />}
                            leftVisible={leftVisible}
                            toggleSidebar={toggleSidebar}
                          >
                            <Fragment>
                              <div className="flex flex-col gap-2 divide-y divide-solid overflow-auto">
                                <BaseSideBar />
                              </div>
                              <div className="grow basis-0" />
                              <SideBarFooter />
                            </Fragment>
                          </Sidebar>
                        </div>
                        <div className="mx-3 my-4 min-w-80 flex-1 rounded-lg">{children}</div>
                      </div>
                    </div>
                    <UsageLimitModal />
                  </SidebarContext.Provider>
                </TableProvider>
              </BaseProvider>
            </AnchorContext.Provider>
          </NotificationProvider>
        </SessionProvider>
      </AppProvider>
    </AppLayout>
  );
};
