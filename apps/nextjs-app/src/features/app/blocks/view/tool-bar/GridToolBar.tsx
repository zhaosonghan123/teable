import { Plus } from '@teable/icons';
import { CreateRecordModal } from '@teable/sdk/components';
import { useTablePermission } from '@teable/sdk/hooks';
import { Button } from '@teable/ui-lib/shadcn/ui/button';
import { GridViewOperators } from './components';
import { useViewConfigurable } from './hook';
import { Others } from './Others';

export const GridToolBar: React.FC = () => {
  const permission = useTablePermission();
  const { isViewConfigurable } = useViewConfigurable();

  return (
    <div className="flex items-center px-1 py-2 sm:gap-1 sm:px-2 md:gap-2 md:px-4">
      <CreateRecordModal>
        <Button
          size={'xs'}
          variant={'outline'}
          disabled={!permission['record|create']}
          className="border-none text-[#2266FF] shadow-none"
        >
          <div className="flex size-[14px] items-center justify-center rounded-full bg-[#2266FF]">
            <Plus className="size-[12px] text-white" />
          </div>
          添加记录
        </Button>
      </CreateRecordModal>
      <div className="h-4 w-px shrink-0 bg-slate-200"></div>
      <div className="flex flex-1 justify-between @container/toolbar">
        <GridViewOperators disabled={!isViewConfigurable} />
        <Others />
      </div>
    </div>
  );
};
