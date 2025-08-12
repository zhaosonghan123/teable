/* eslint-disable @next/next/no-html-link-for-pages */
import { RecordProvider } from '@teable/sdk/context';
import { SearchProvider } from '@teable/sdk/context/query';
import { useIsHydrated } from '@teable/sdk/hooks';
import { cn } from '@teable/ui-lib/shadcn';
import { useRouter } from 'next/router';
import { CalendarViewBase } from '@/features/app/blocks/view/calendar/CalendarViewBase';
import { CalendarProvider } from '@/features/app/blocks/view/calendar/context';
import { CalendarToolbar } from './toolbar';

export const CalendarView = () => {
  const isHydrated = useIsHydrated();
  const {
    query: { hideToolBar },
  } = useRouter();

  return (
    <div className={cn('flex size-full flex-col bg-white rounded-lg')}>
      <div className="flex w-full grow flex-col overflow-hidden border md:rounded-lg md:shadow-lg">
        <SearchProvider>
          <RecordProvider>
            {!hideToolBar && <CalendarToolbar />}
            <CalendarProvider>
              <div className="w-full grow overflow-hidden">
                {isHydrated && <CalendarViewBase />}
              </div>
            </CalendarProvider>
          </RecordProvider>
        </SearchProvider>
      </div>
    </div>
  );
};
