import type { ReactNode } from 'react';

export interface ISidebarHeaderProps {
  headerLeft: ReactNode;
}

export const SidebarHeader = (prop: ISidebarHeaderProps) => {
  const { headerLeft } = prop;

  return <div className="flex h-[52px] w-full items-center gap-1 px-2 py-4">{headerLeft}</div>;
};
