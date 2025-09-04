import { FileCsv, FileExcel } from '@teable/icons';
import { SUPPORTEDTYPE } from '@teable/openapi';
import { useBasePermission, useConnection } from '@teable/sdk';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@teable/ui-lib';
import { Button } from '@teable/ui-lib/shadcn/ui/button';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import { useRef, useState } from 'react';
import { GUIDE_CREATE_TABLE } from '@/components/Guide';
import type { ICreateDashboardDialogRef } from '../../dashboard/components/CreateDashboardDialog';
import { CreateDashboardDialog } from '../../dashboard/components/CreateDashboardDialog';
import { TableImport } from '../import-table';
import Dashboard from './assets/dashboard.svg';
import Table from './assets/table.svg';
import { DashboardList } from './DashboardList';
import { DraggableList } from './DraggableList';
import { NoDraggableList } from './NoDraggableList';
import { useAddTable } from './useAddTable';

export const TableList: React.FC = () => {
  const { connected } = useConnection();
  const addTable = useAddTable();
  const permission = useBasePermission();
  const { t } = useTranslation(['table']);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [fileType, setFileType] = useState<SUPPORTEDTYPE>(SUPPORTEDTYPE.CSV);
  const createDashboardDialogRef = useRef<ICreateDashboardDialogRef>(null);
  const importFile = (type: SUPPORTEDTYPE) => {
    setDialogVisible(true);
    setFileType(type);
  };

  return (
    <div className="flex w-full flex-col gap-2 overflow-hidden">
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <div className="px-[14px]">
            {permission?.['table|create'] && (
              <Button
                variant={'outline'}
                size={'xs'}
                className={`${GUIDE_CREATE_TABLE} h-[30px] w-full font-normal text-[#505968] shadow-none hover:bg-[#F3F3F3] hover:text-[#373946]`}
              >
                <Image
                  src={'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/plus.svg'}
                  alt="add"
                  width={10}
                  height={10}
                />
                新建
              </Button>
            )}
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-[168px] space-y-1 p-[6px]">
          <DropdownMenuItem onClick={addTable} className="cursor-pointer px-0">
            <Button variant="ghost" size="xs" className="h-4 py-[6px]">
              <div className="flex size-4 items-center justify-center">
                <Table className="text-[#676C74]" />
              </div>
              {t('table.operator.createBlank')}
            </Button>
          </DropdownMenuItem>
          <CreateDashboardDialog ref={createDashboardDialogRef}>
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault();
                createDashboardDialogRef.current?.open();
              }}
              className="cursor-pointer px-0"
            >
              <Button variant="ghost" size="xs" className="h-4">
                <div className="flex size-4 items-center justify-center">
                  <Dashboard className="text-[#676C74]" />
                </div>
                创建一个仪表盘
              </Button>
            </DropdownMenuItem>
          </CreateDashboardDialog>
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="px-2 text-xs font-normal text-muted-foreground">
            {t('table:import.menu.addFromOtherSource')}
          </DropdownMenuLabel>
          <DropdownMenuItem
            className="cursor-pointer px-0"
            onClick={() => importFile(SUPPORTEDTYPE.CSV)}
          >
            <Button variant="ghost" size="xs" className="h-4">
              <FileCsv className="size-4" />
              {t('table:import.menu.csvFile')}
            </Button>
          </DropdownMenuItem>
          <DropdownMenuItem
            className="cursor-pointer px-0"
            onClick={() => importFile(SUPPORTEDTYPE.EXCEL)}
          >
            <Button variant="ghost" size="xs" className="h-4">
              <FileExcel className="size-4" />
              {t('table:import.menu.excelFile')}
            </Button>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {dialogVisible && (
        <TableImport
          fileType={fileType}
          open={dialogVisible}
          onOpenChange={(open) => setDialogVisible(open)}
        />
      )}

      <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-[14px]">
        {/* 展示表格列表 */}
        {connected && permission?.['table|update'] ? <DraggableList /> : <NoDraggableList />}
        {/* 展示仪表盘列表 */}
        <DashboardList />
      </div>
    </div>
  );
};
