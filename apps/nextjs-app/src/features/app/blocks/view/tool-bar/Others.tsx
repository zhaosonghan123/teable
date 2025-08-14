import { Code2, Database, MoreHorizontal } from '@teable/icons';
import { useBaseId, useTableId, useTablePermission } from '@teable/sdk/hooks';
import {
  Button,
  cn,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tooltip,
  TooltipTrigger,
  TooltipProvider,
  TooltipPortal,
  TooltipContent,
} from '@teable/ui-lib';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { GUIDE_API_BUTTON } from '@/components/Guide';
import { SearchButton } from '../search/SearchButton';
import { PersonalViewSwitch } from './components';
import { UndoRedoButtons } from './components/UndoRedoButtons';
import { SharePopover } from './SharePopover';
import { ToolBarButton } from './ToolBarButton';

const OthersList = ({
  classNames,
  className,
  showApi = false,
}: {
  classNames?: { textClassName?: string; buttonClassName?: string };
  className?: string;
  showApi?: boolean;
}) => {
  const permission = useTablePermission();
  const { t } = useTranslation('table');
  const baseId = useBaseId() as string;
  const tableId = useTableId();

  const { textClassName, buttonClassName } = classNames ?? {};

  return (
    <div className={cn('gap-1 flex items-center ml-[10px]', className)}>
      <SharePopover>
        {(text, isActive) => (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <ToolBarButton
                  isActive={isActive}
                  textClassName={textClassName}
                  className={cn(buttonClassName, 'size-6 p-0')}
                  disabled={!permission['view|update']}
                >
                  <Image
                    src="https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/share.svg"
                    alt="share"
                    className="shrink-0"
                    width={14}
                    height={14}
                  />
                </ToolBarButton>
              </TooltipTrigger>
              <TooltipPortal>
                <TooltipContent>
                  <p>视图分享</p>
                </TooltipContent>
              </TooltipPortal>
            </Tooltip>
          </TooltipProvider>
        )}
      </SharePopover>
      {showApi && (
        <Popover>
          <PopoverTrigger asChild>
            <ToolBarButton
              text="API"
              className={cn(GUIDE_API_BUTTON, buttonClassName, 'ml-[10px]')}
              textClassName={textClassName}
            >
              <Code2 className="size-4" />
            </ToolBarButton>
          </PopoverTrigger>
          <PopoverContent side="bottom" align="start" className="w-48 p-0">
            <Button
              variant={'ghost'}
              size={'xs'}
              className="w-full justify-start font-normal"
              asChild
            >
              <Link
                href={{
                  pathname: '/developer/tool/query-builder',
                  query: { baseId, tableId },
                }}
                target="_blank"
              >
                <Code2 className="size-4" />
                {t('toolbar.others.api.restfulApi')}
              </Link>
            </Button>
            <Button
              variant={'ghost'}
              size={'xs'}
              className="w-full justify-start font-normal"
              asChild
            >
              <Link
                href={{
                  pathname: '/base/[baseId]/design',
                  query: { baseId, tableId },
                }}
              >
                <Database className="pr-1 text-lg" />
                {t('toolbar.others.api.databaseConnection')}
              </Link>
            </Button>
          </PopoverContent>
        </Popover>
      )}
      <PersonalViewSwitch textClassName={textClassName} buttonClassName={buttonClassName} />
    </div>
  );
};

const OthersMenu = ({ className, showApi = false }: { className?: string; showApi?: boolean }) => {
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
      <PopoverContent side="bottom" align="start" className="w-40 p-0">
        <OthersList
          className="flex flex-col"
          classNames={{ textClassName: 'inline', buttonClassName: 'justify-start rounded-none' }}
          showApi={showApi}
        />
      </PopoverContent>
    </Popover>
  );
};

export const Others: React.FC<{ showApi?: boolean }> = ({ showApi = false }) => {
  return (
    <div className="flex flex-1 items-center justify-end @container/toolbar-others md:gap-1">
      <UndoRedoButtons />
      <div className="ml-[11px] mr-[10px] h-4 w-px shrink-0 bg-slate-200"></div>
      <SearchButton />
      <OthersList
        className="hidden @md/toolbar:flex"
        classNames={{ textClassName: '@[300px]/toolbar-others:inline' }}
        showApi={showApi}
      />
      <OthersMenu className="@md/toolbar:hidden" showApi={showApi} />
    </div>
  );
};
