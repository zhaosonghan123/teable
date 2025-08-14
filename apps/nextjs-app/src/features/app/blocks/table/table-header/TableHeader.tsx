import {
  HelpCircle,
  History,
  MoreHorizontal,
  Puzzle,
  Settings,
  Trash2,
  UserPlus,
} from '@teable/icons';
import { RecordHistory } from '@teable/sdk/components/expand-record/RecordHistory';
import { useBase, useBasePermission, useIsHydrated, useTableId, useView } from '@teable/sdk/hooks';
import {
  Button,
  cn,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ScrollArea,
  ScrollBar,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  Tooltip,
  TooltipContent,
  TooltipPortal,
  TooltipTrigger,
  TooltipProvider,
} from '@teable/ui-lib/shadcn';
import { Code2, Database } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { Fragment, useState } from 'react';
import { ChatTriggerButton } from '@/features/app/components/ai-chat/panel/ChatTriggerButton';
import { BaseCollaboratorModalTrigger } from '@/features/app/components/collaborator-manage/base/BaseCollaboratorModal';
import { NotificationsManage } from '@/features/app/components/notifications/NotificationsManage';
import { useSidebarContext } from '@/features/app/components/sidebar/Sidebar';
import { useBaseUsage } from '@/features/app/hooks/useBaseUsage';
import { tableConfig } from '@/features/i18n/table.config';
import { usePluginPanelStorage } from '../../../components/plugin-panel/hooks/usePluginPanelStorage';
import { TableTrash } from '../../trash/components/TableTrash';
import { TableTrashDialog } from '../../trash/components/TableTrashDialog';
import { ExpandViewList } from '../../view/list/ExpandViewList';
import { ViewList } from '../../view/list/ViewList';
import { useLockedViewTipStore } from '../store';
import { AddView } from './AddView';
import { Collaborators } from './Collaborators';
import { LockedViewTip } from './LockedViewTip';
// import { TableInfo } from './TableInfo';

const RightList = ({
  className,
  buttonClassName,
}: {
  className?: string;
  buttonClassName?: string;
}) => {
  const router = useRouter();
  const base = useBase();
  const tableId = useTableId();
  const { t } = useTranslation(tableConfig.i18nNamespaces);
  const basePermission = useBasePermission();
  const isHydrated = useIsHydrated();
  const usage = useBaseUsage();

  const { automationEnable = true, advancedPermissionsEnable = true } = usage?.limit ?? {};

  const hasTableHistoryPermission = basePermission?.['table_record_history|read'];
  const hasTableTrashPermission = basePermission?.['table|trash_read'];

  const [isHistoryDialogOpen, setHistoryDialogOpen] = useState(false);
  const [isTrashDialogOpen, setTrashDialogOpen] = useState(false);
  const { toggleVisible: togglePluginPanel } = usePluginPanelStorage(tableId!);

  const onRecordClick = (recordId: string) => {
    router.push(
      {
        pathname: router.pathname,
        query: { ...router.query, recordId },
      },
      undefined,
      {
        shallow: true,
      }
    );
  };

  return (
    <div className={cn('flex', className)}>
      {isHydrated && <Collaborators className="mr-3 flex" />}
      <span className="mr-[6px] flex gap-3">
        {/* Gaotu 需要可编辑/可搭建/可管理 */}
        {(base.role === 'creator' || base.role === 'owner' || base.role === 'editor') && (
          <BaseCollaboratorModalTrigger
            base={{
              name: base.name,
              role: base.role,
              id: base.id,
            }}
          >
            <Button variant="default" size="xs" className="flex px-3 py-[3px]">
              <span className="hidden @md/view-header:inline">分享</span>
            </Button>
          </BaseCollaboratorModalTrigger>
        )}
        {basePermission?.['automation|read'] && (
          <Button
            variant="secondary"
            size="xs"
            className="px-3"
            disabled={!automationEnable}
            asChild
          >
            <Link
              href={{
                pathname: '/base/[baseId]/automation',
                query: { baseId: base.id },
              }}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t('common:noun.automation')}
            </Link>
          </Button>
        )}
      </span>

      <ChatTriggerButton />
      {basePermission?.['base|authority_matrix_config'] && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <Button
                variant="ghost"
                className="size-[26px] px-0 hover:bg-[#DCE3EF]"
                size="xs"
                disabled={!advancedPermissionsEnable}
                asChild
              >
                <Link
                  href={{
                    pathname: '/base/[baseId]/authority-matrix',
                    query: { baseId: base.id },
                  }}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Image
                    src="https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/authority-matrix.svg"
                    alt="authority-matrix"
                    width={14}
                    height={13}
                  />
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipPortal>
              <TooltipContent>
                <p>权限矩阵</p>
              </TooltipContent>
            </TooltipPortal>
          </Tooltip>
        </TooltipProvider>
      )}
      <NotificationsManage />
      <div className="flex">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="xs"
                    className={cn('flex size-[26px] px-0', buttonClassName, 'hover:bg-[#DCE3EF]')}
                  >
                    <Image
                      src="https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/menu.svg"
                      alt="menu"
                      width={12}
                      height={10}
                    />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="flex w-[130px] flex-col gap-1 p-[6px]">
                  {(hasTableHistoryPermission || hasTableTrashPermission) && (
                    <>
                      {hasTableHistoryPermission && (
                        <DropdownMenuItem
                          onSelect={() => setHistoryDialogOpen(true)}
                          className="h-7 text-[13px]"
                        >
                          <History className="mr-1 size-[13px]" />
                          {t('table:table.tableRecordHistory')}
                        </DropdownMenuItem>
                      )}
                      {hasTableTrashPermission && (
                        <DropdownMenuItem
                          onSelect={() => setTrashDialogOpen(true)}
                          className="h-7 text-[13px]"
                        >
                          <Trash2 className="mr-1 size-[13px]" />
                          {t('table:tableTrash.title')}
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="mr-1 h-7 text-[13px]">
                      <Code2 className="mr-1 size-4" />
                      API
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      <DropdownMenuItem asChild className="h-7 text-[13px]">
                        <Link
                          href={{
                            pathname: '/developer/tool/query-builder',
                            query: { baseId: base.id, tableId },
                          }}
                          target="_blank"
                        >
                          <Code2 className="mr-1 size-[13px]" />
                          {t('toolbar.others.api.restfulApi', 'RESTful API')}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="h-7 text-[13px]">
                        <Link
                          href={{
                            pathname: '/base/[baseId]/design',
                            query: { baseId: base.id, tableId },
                          }}
                        >
                          <Database className="size-4 pr-1" />
                          {t('toolbar.others.api.databaseConnection', '数据库连接')}
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  <DropdownMenuItem asChild className="h-7 text-[13px]">
                    <Link
                      href={{
                        pathname: '/base/[baseId]/design',
                        query: { baseId: base.id, tableId },
                      }}
                      title={t('common:noun.design')}
                    >
                      <Settings className="mr-1 size-[13px]" />
                      {t('common:noun.design')}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={togglePluginPanel} className="h-7 text-[13px]">
                    <Puzzle className="mr-1 size-[13px]" />
                    {t('plugin:title', '插件')}
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="h-7 text-[13px]">
                    <a
                      href={t('help.mainLink')}
                      title={t('help.title')}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <HelpCircle className="mr-1 size-[13px]" />
                      {t('help.title')}
                    </a>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TooltipTrigger>
            <TooltipPortal>
              <TooltipContent>
                <p>更多</p>
              </TooltipContent>
            </TooltipPortal>
          </Tooltip>
        </TooltipProvider>
      </div>
      {/* 
      <BaseCollaboratorModalTrigger
        base={{
          name: base.name,
          role: base.role,
          id: base.id,
        }}
      >
        <Button variant="default" size="xs" className="flex">
          <UserPlus className="size-4" />{' '}
          <span className="hidden @md/view-header:inline">{t('space:action.invite')}</span>
        </Button>
      </BaseCollaboratorModalTrigger>
      */}

      {hasTableHistoryPermission && (
        <Dialog open={isHistoryDialogOpen} onOpenChange={setHistoryDialogOpen}>
          <DialogContent className="flex h-[90%] max-w-4xl flex-col gap-0 p-0">
            <DialogHeader className="border-b p-4">
              <DialogTitle>{t('table:table.tableRecordHistory')}</DialogTitle>
            </DialogHeader>
            <RecordHistory onRecordClick={onRecordClick} />
          </DialogContent>
        </Dialog>
      )}

      {hasTableTrashPermission && (
        <TableTrashDialog open={isTrashDialogOpen} onOpenChange={setTrashDialogOpen} />
      )}
    </div>
  );
};

const RightMenu = ({ className }: { className?: string }) => {
  const router = useRouter();
  const base = useBase();
  const tableId = useTableId();
  const basePermission = useBasePermission();
  const { t } = useTranslation(tableConfig.i18nNamespaces);

  const hasTableHistoryPermission = basePermission?.['table_record_history|read'];
  const hasTableTrashPermission = basePermission?.['table|trash_read'];

  // eslint-disable-next-line sonarjs/no-identical-functions
  const onRecordClick = (recordId: string) => {
    router.push(
      {
        pathname: router.pathname,
        query: { ...router.query, recordId },
      },
      undefined,
      {
        shallow: true,
      }
    );
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={'ghost'}
          size={'xs'}
          className={cn('font-normal shrink-0 truncate', className)}
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="start" className="w-32 p-0">
        <div className="flex flex-col">
          <Collaborators className="flex p-2" />
          <BaseCollaboratorModalTrigger
            base={{
              name: base.name,
              role: base.role,
              id: base.id,
            }}
          >
            <Button variant="ghost" size="xs" className="flex justify-start">
              <UserPlus className="size-4" /> {t('space:action.invite')}
            </Button>
          </BaseCollaboratorModalTrigger>
          {hasTableHistoryPermission && (
            <Sheet modal={true}>
              <SheetTrigger asChild>
                <Button size="xs" variant="ghost" className="flex justify-start">
                  <History className="size-4" />
                  {t('table:table.tableRecordHistory')}
                </Button>
              </SheetTrigger>
              <SheetContent
                className="h-5/6 overflow-hidden rounded-t-lg p-0"
                side="bottom"
                closeable={false}
              >
                <SheetHeader className="h-16 justify-center border-b text-2xl">
                  {t('table:table.tableRecordHistory')}
                </SheetHeader>
                <RecordHistory onRecordClick={onRecordClick} />
              </SheetContent>
            </Sheet>
          )}
          {hasTableTrashPermission && (
            <Sheet modal={true}>
              <SheetTrigger asChild>
                <Button size="xs" variant="ghost" className="flex justify-start">
                  <Trash2 className="size-4" />
                  {t('table:tableTrash.title')}
                </Button>
              </SheetTrigger>
              <SheetContent
                className="h-5/6 overflow-hidden rounded-t-lg p-0"
                side="bottom"
                closeable={false}
              >
                <SheetHeader className="h-16 justify-center border-b text-2xl">
                  {t('table:tableTrash.title')}
                </SheetHeader>
                <TableTrash />
              </SheetContent>
            </Sheet>
          )}
          <Button asChild variant="ghost" size="xs" className="flex justify-start">
            <Link
              href={{
                pathname: '/base/[baseId]/design',
                query: { baseId: base.id, tableId },
              }}
              title={t('common:noun.design')}
            >
              <Settings className="size-4" /> {t('common:noun.design')}
            </Link>
          </Button>
          <Button asChild variant="ghost" size="xs" className="flex justify-start">
            <a href={t('help.mainLink')} title={t('help.title')} target="_blank" rel="noreferrer">
              <HelpCircle className="size-4" /> {t('help.title')}
            </a>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export const TableHeader: React.FC = () => {
  const view = useView();
  const { visible } = useLockedViewTipStore();
  const { leftVisible } = useSidebarContext();
  const tipVisible = view?.isLocked && visible;

  return (
    <Fragment>
      <div
        className={cn(
          'flex h-[40px] shrink-0 flex-row items-center gap-2 @container/view-header',
          tipVisible && 'border-b'
        )}
      >
        {/* <TableInfo className="shrink-0 grow-0" /> */}
        {!leftVisible && (
          <span>
            <ExpandViewList />
            <span className="ml-1 text-xs text-muted-foreground">/</span>
          </span>
        )}
        <ScrollArea className="h-[40px]">
          <div className="flex h-[40px] items-center">
            <ViewList />
          </div>
          <ScrollBar orientation="horizontal" className="relative z-30" />
        </ScrollArea>
        <AddView />
        <div className="grow basis-0"></div>
        <RightList className="mb-3 mr-2 hidden min-w-[280px] gap-1 @md/view-header:flex" />
        <RightMenu className="flex @md/view-header:hidden" />
      </div>
      {tipVisible && <LockedViewTip />}
    </Fragment>
  );
};
