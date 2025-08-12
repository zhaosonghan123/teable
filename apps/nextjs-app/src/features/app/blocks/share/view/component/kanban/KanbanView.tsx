import { RecordProvider } from '@teable/sdk/context';
import { SearchProvider } from '@teable/sdk/context/query';
import { useIsHydrated } from '@teable/sdk/hooks';
import { cn } from '@teable/ui-lib/shadcn';
import { useRouter } from 'next/router';
import { KanbanProvider } from '@/features/app/blocks/view/kanban/context';
import { KanbanViewBase } from '@/features/app/blocks/view/kanban/KanbanViewBase';
import { EmbedFooter } from '../../EmbedFooter';
import { GroupPointProvider } from '../grid/aggregation';
import { KanbanToolbar } from './toolbar';

export const KanbanView = () => {
  const isHydrated = useIsHydrated();
  const {
    query: { hideToolBar, embed },
  } = useRouter();

  return (
    <div className={cn('flex size-full flex-col bg-white rounded-lg')}>
      <div className="flex w-full grow flex-col overflow-hidden border md:rounded-lg md:shadow-lg">
        <SearchProvider>
          <RecordProvider>
            <GroupPointProvider>
              {!hideToolBar && <KanbanToolbar />}
              <KanbanProvider>
                <div className="w-full grow overflow-hidden">
                  {isHydrated && <KanbanViewBase />}
                </div>
              </KanbanProvider>
              {embed && <EmbedFooter />}
            </GroupPointProvider>
          </RecordProvider>
        </SearchProvider>
      </div>
    </div>
  );
};
