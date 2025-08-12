// import { ChevronsLeft } from '@teable/icons';
import { useIsMobile } from '@teable/sdk';
import { Button, cn } from '@teable/ui-lib';
import Image from 'next/image';
import type { FC, PropsWithChildren, ReactNode } from 'react';
import React from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
// import { SIDE_BAR_WIDTH } from '../toggle-side-bar/constant';
// import { HoverWrapper } from '../toggle-side-bar/HoverWrapper';
import { SheetWrapper } from '../toggle-side-bar/SheetWrapper';
import { SidebarHeader } from './SidebarHeader';

interface ISidebarProps {
  headerLeft: ReactNode;
  leftVisible: boolean;
  toggleSidebar: () => void;
}

interface ISidebarContextValue {
  toggleSidebar: () => void;
  leftVisible: boolean;
}

export const SidebarContext = React.createContext<ISidebarContextValue | null>(null);

export const useSidebarContext = () => {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebarContext must be used within a Sidebar component');
  }
  return context;
};

export const Sidebar: FC<PropsWithChildren<ISidebarProps>> = (props) => {
  const { headerLeft, children, leftVisible, toggleSidebar } = props;
  const isMobile = useIsMobile();

  useHotkeys(`meta+b`, toggleSidebar);

  return (
    <>
      {isMobile ? (
        <SheetWrapper>
          <div className="group/sidebar flex size-full flex-col overflow-hidden bg-popover p-5">
            <SidebarHeader headerLeft={headerLeft} />
            <SidebarContext.Provider value={{ toggleSidebar, leftVisible }}>
              {children}
            </SidebarContext.Provider>
          </div>
        </SheetWrapper>
      ) : (
        <div
          className={cn('peer flex w-0 flex-shrink-0 h-full rounded-lg', {
            'overflow-hidden sidebar-collapsed': !leftVisible,
            'w-[200px] sidebar-expanded': leftVisible,
          })}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="group/sidebar flex size-full flex-col overflow-hidden rounded-lg bg-popover">
            <SidebarHeader headerLeft={headerLeft} />
            <SidebarContext.Provider value={{ toggleSidebar, leftVisible }}>
              {leftVisible && children}
            </SidebarContext.Provider>
          </div>
        </div>
      )}

      {!isMobile && !leftVisible && (
        <>
          <Button
            className={cn(
              'absolute bottom-[20%] p-3 rounded-none -left-0 rounded-r-full z-40',
              'transition-all duration-200 ease-in-out',
              'hover:pl-5 hover:pr-4'
            )}
            variant={'outline'}
            size="xs"
            onClick={toggleSidebar}
          >
            <Image
              src={'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/sidebar-collapse.svg'}
              alt="展开侧边栏"
              width={14}
              height={14}
              className="size-[14px] rotate-180"
            />
          </Button>
        </>
        // <HoverWrapper size={SIDE_BAR_WIDTH}>
        //   <HoverWrapper.Trigger>
        //     <Button
        //       className={cn('absolute bottom-10 p-3 rounded-none -left-0 rounded-r-full z-40')}
        //       variant={'outline'}
        //       size="xs"
        //       onClick={toggleSidebar}
        //     >
        //       <Image
        //         src={'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/sidebar-collapse.svg'}
        //         alt="展开侧边栏"
        //         width={14}
        //         height={14}
        //         className="size-[14px] rotate-180"
        //       />
        //     </Button>
        //   </HoverWrapper.Trigger>
        //   <HoverWrapper.content>
        //     <div
        //       className="group/sidebar flex size-full flex-col overflow-hidden bg-popover"
        //       onContextMenu={(e) => e.preventDefault()}
        //     >
        //       <SidebarHeader headerLeft={headerLeft} />
        //       <SidebarContext.Provider value={{ toggleSidebar, leftVisible }}>
        //         {children}
        //       </SidebarContext.Provider>
        //     </div>
        //   </HoverWrapper.content>
        // </HoverWrapper>
      )}
    </>
  );
};
