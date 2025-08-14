import { useQuery } from '@tanstack/react-query';
import { ChevronDown } from '@teable/icons';
import { getDashboardList } from '@teable/openapi';
import { ReactQueryKeys } from '@teable/sdk/config';
import { useBaseId, useTableId, useTables } from '@teable/sdk/hooks';
import {
  Popover,
  PopoverTrigger,
  Button,
  PopoverContent,
  CommandInput,
  CommandEmpty,
  CommandList,
  CommandItem,
  Command,
  cn,
} from '@teable/ui-lib/shadcn';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { useState, useMemo, useCallback } from 'react';
import { Emoji } from '@/features/app/components/emoji/Emoji';
import { tableConfig } from '@/features/i18n/table.config';

// 表格图标组件
const TableIcon = () => (
  <div className="flex size-4 items-center justify-center">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M3 3h18v18H3V3zm2 2v14h14V5H5zm2 2h10v2H7V7zm0 4h10v2H7v-2zm0 4h10v2H7v-2z"
        fill="currentColor"
      />
    </svg>
  </div>
);

// 仪表盘图标组件
const DashboardIcon = () => (
  <div className="flex size-4 items-center justify-center">
    <svg width="14" height="14" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M6.5 0C10.0898 4.87668e-06 13 2.90703 13 6.49316C13.0021 8.07564 12.4242 9.60439 11.375 10.7891C10.909 11.3169 10.3598 11.7651 9.75 12.1172L9.54883 12.2334C9.44221 12.2949 9.3152 12.3121 9.19629 12.2803C9.07749 12.2484 8.97657 12.17 8.91504 12.0635L8.68262 11.6611C8.62125 11.5547 8.60408 11.4283 8.63574 11.3096C8.66761 11.1906 8.83087 11.0889 8.9375 11.0273L9.13867 10.9111C9.61789 10.6339 10.0494 10.2811 10.416 9.86621C11.234 8.94093 11.6923 7.75317 11.6924 6.49316C11.6924 3.67681 9.32099 1.30762 6.5 1.30762C3.67913 1.30762 1.30783 3.67693 1.30762 6.49219C1.30535 7.7351 1.75973 8.93594 2.58398 9.86621C2.95038 10.2812 3.3819 10.6343 3.86133 10.9111L4.0625 11.0273C4.16913 11.0889 4.33142 11.1907 4.36328 11.3096C4.39503 11.4283 4.37879 11.5546 4.31738 11.6611L4.08496 12.0635C4.02343 12.17 3.92251 12.2484 3.80371 12.2803C3.6848 12.3121 3.55779 12.2949 3.45117 12.2334L3.25 12.1172C2.64045 11.7647 2.09132 11.3166 1.625 10.7891C0.584567 9.61121 3.32453e-05 8.09629 0 6.49316C0 2.90703 2.91015 0 6.5 0ZM8.90625 3.38672C9.02933 3.38674 9.14733 3.43544 9.23438 3.52246L9.47754 3.76562C9.56453 3.85265 9.61323 3.97071 9.61328 4.09375C9.61328 4.21682 9.56453 4.33482 9.47754 4.42188L7.5498 6.34863C7.55701 6.39855 7.56249 6.44897 7.5625 6.5C7.5625 6.78169 7.45016 7.05179 7.25098 7.25098C7.05179 7.45016 6.78169 7.5625 6.5 7.5625C6.2184 7.56244 5.94815 7.45011 5.74902 7.25098C5.54998 7.05182 5.43848 6.78158 5.43848 6.5C5.43854 6.2184 5.54989 5.94815 5.74902 5.74902C5.94815 5.54989 6.2184 5.43854 6.5 5.43848C6.55028 5.43848 6.60021 5.4432 6.64941 5.4502L8.57812 3.52246C8.66518 3.43547 8.78318 3.38672 8.90625 3.38672Z"
        fill="currentColor"
      />
    </svg>
  </div>
);

export const ExpandViewList = () => {
  const { t } = useTranslation(tableConfig.i18nNamespaces);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const baseId = useBaseId()!;
  const currentTableId = useTableId();
  const currentDashboardId = router.query.dashboardId;
  const tables = useTables();

  // 获取仪表盘列表
  const { data: dashboardList } = useQuery({
    queryKey: ReactQueryKeys.getDashboardList(baseId),
    queryFn: ({ queryKey }) => getDashboardList(queryKey[1]).then((res) => res.data),
    enabled: !!baseId,
  });

  // 创建名称映射，用于搜索过滤
  const nameMap = useMemo(() => {
    const map: Record<string, string> = {};
    tables.forEach((table) => {
      map[table.name] = table.name;
    });
    dashboardList?.forEach((dashboard) => {
      map[dashboard.name] = dashboard.name;
    });
    return map;
  }, [tables, dashboardList]);

  // 自定义过滤函数
  const filter = useCallback(
    (value: string, search: string) => {
      if (!search) return 1;
      const name = nameMap[value];
      if (!name) return 0;
      return name.toLowerCase().includes(search.toLowerCase()) ? 1 : 0;
    },
    [nameMap]
  );

  // 导航到表格
  const navigateToTable = (tableId: string) => {
    router.push(`/base/${baseId}/${tableId}`, undefined, { shallow: true });
    setOpen(false);
  };

  // 导航到仪表盘
  const navigateToDashboard = (dashboardId: string) => {
    router.push(`/base/${baseId}/dashboard?dashboardId=${dashboardId}`);
    setOpen(false);
  };

  // 获取当前表格信息
  const currentTable = tables.find((table) => table.id === currentTableId);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button className="shrink-0 gap-1 pl-2 pr-1 hover:bg-white" size="sm" variant="ghost">
          <span className="max-w-20 truncate text-xs">{currentTable?.name || '无表格'}</span>
          <ChevronDown className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="start" className="p-1">
        <Command filter={filter}>
          <CommandInput className="h-9" placeholder="搜索" />
          <CommandEmpty>{t('common:noResult')}</CommandEmpty>
          <CommandList className="p-0.5">
            {tables.map((table) => {
              const isCurrentTable = table.id === currentTableId;
              return (
                <CommandItem
                  key={table.id}
                  value={table.name}
                  className={cn('cursor-pointer', isCurrentTable ? 'bg-muted' : '')}
                  onSelect={() => navigateToTable(table.id)}
                >
                  {table.icon ? (
                    <Emoji className="size-4" emoji={table.icon} size={'1rem'} />
                  ) : (
                    <div className="flex size-4 items-center justify-center">
                      <TableIcon />
                    </div>
                  )}
                  <span className="ml-2 truncate text-sm">{table.name}</span>
                </CommandItem>
              );
            })}

            {dashboardList && dashboardList.length > 0 && (
              <>
                {dashboardList.map((dashboard) => {
                  const isActiveDashboard = dashboard.id === currentDashboardId;
                  return (
                    <CommandItem
                      key={`dashboard-${dashboard.id}`}
                      value={dashboard.name}
                      className={cn('cursor-pointer', isActiveDashboard ? 'bg-muted' : '')}
                      onSelect={() => navigateToDashboard(dashboard.id)}
                    >
                      <DashboardIcon />
                      <span className="ml-2 truncate text-sm">{dashboard.name}</span>
                    </CommandItem>
                  );
                })}
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
