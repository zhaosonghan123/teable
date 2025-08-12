import { RecordProvider, RowCountProvider } from '@teable/sdk/context';
import { SearchProvider } from '@teable/sdk/context/query';
import { useIsHydrated } from '@teable/sdk/hooks';
import { cn } from '@teable/ui-lib/shadcn';
import { useRouter } from 'next/router';
import { GalleryProvider } from '@/features/app/blocks/view/gallery/context';
import { GalleryViewBase } from '@/features/app/blocks/view/gallery/GalleryViewBase';
import { GalleryToolbar } from './toolbar';

export const GalleryView = () => {
  const isHydrated = useIsHydrated();
  const {
    query: { hideToolBar },
  } = useRouter();
  return (
    <div className={cn('flex size-full flex-col bg-white rounded-lg')}>
      <div className="flex w-full grow flex-col overflow-hidden border md:rounded-lg md:shadow-lg">
        <SearchProvider>
          <RecordProvider>
            <RowCountProvider>
              {!hideToolBar && <GalleryToolbar />}
              <GalleryProvider>
                <div className="w-full grow overflow-hidden">
                  {isHydrated && <GalleryViewBase />}
                </div>
              </GalleryProvider>
            </RowCountProvider>
          </RecordProvider>
        </SearchProvider>
      </div>
    </div>
  );
};
