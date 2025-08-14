import { ViewType } from '@teable/core';
import { Pencil, Trash2, Export, Copy, Lock, Star } from '@teable/icons';
import { useTableId, useTablePermission } from '@teable/sdk/hooks';
import type { IViewInstance } from '@teable/sdk/model';
import {
  Button,
  Separator,
  Popover,
  PopoverContent,
  PopoverTrigger,
  cn,
  PopoverAnchor,
} from '@teable/ui-lib/shadcn';
import { Input } from '@teable/ui-lib/shadcn/ui/input';
import { Unlock } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { useState, useRef, Fragment, useEffect } from 'react';
import { useDownload } from '../../../hooks/useDownLoad';
import { usePinMap } from '../../space/usePinMap';
import { VIEW_ICON_MAP } from '../constant';
import { useGridSearchStore } from '../grid/useGridSearchStore';
import { PinViewItem } from './PinViewItem';
import { useDeleteView } from './useDeleteView';
import { useDuplicateView } from './useDuplicateView';

interface IProps {
  view: IViewInstance;
  removable: boolean;
  isActive: boolean;
  isLast?: boolean;
}

export const ViewListItem: React.FC<IProps> = ({ view, removable, isActive, isLast = false }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [open, setOpen] = useState(false);
  const tableId = useTableId();
  const router = useRouter();
  const baseId = router.query.baseId as string;
  const duplicateView = useDuplicateView(view);
  const deleteView = useDeleteView(view.id);
  const permission = useTablePermission();
  const { t } = useTranslation('table');
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const viewItemRef = useRef<HTMLDivElement>(null);
  const { trigger } = useDownload({
    downloadUrl: `/api/export/${tableId}?viewId=${view.id}`,
    key: 'view',
  });
  const { resetSearchHandler } = useGridSearchStore();

  useEffect(() => {
    isActive &&
      setTimeout(() => {
        viewItemRef.current?.scrollIntoView({
          behavior: 'smooth',
        });
      }, 0);
  }, [isActive]);

  const navigateHandler = () => {
    resetSearchHandler?.();
    router.push(
      {
        pathname: '/base/[baseId]/[tableId]/[viewId]',
        query: { baseId, tableId: tableId, viewId: view.id },
      },
      undefined,
      { shallow: Boolean(view.id) }
    );
  };
  const ViewIcon = VIEW_ICON_MAP[view.type];
  const pinMap = usePinMap();
  const isPin = pinMap?.[view.id];

  const showViewMenu = !isEditing && (permission['view|delete'] || permission['view|update']);

  // 图标URL映射
  const getViewIconUrl = (viewType: ViewType) => {
    const iconMap = {
      [ViewType.Grid]: 'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/sheet.svg',
      [ViewType.Gantt]: 'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/sheet.svg',
      [ViewType.Gallery]: 'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/gallery.svg',
      [ViewType.Calendar]: 'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/calendar.svg',
      [ViewType.Kanban]: 'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/kanban.svg',
      [ViewType.Form]: 'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/form.svg',
      [ViewType.Plugin]: '',
    };
    return iconMap[viewType] as string;
  };

  const commonPart = (
    <div className="relative flex w-full items-center overflow-hidden">
      {view.type === ViewType.Plugin ? (
        <Image
          className="mr-[6px] size-4 shrink-0"
          width={16}
          height={16}
          src={view.options.pluginLogo}
          alt={view.name}
        />
      ) : (
        <Fragment>
          {view.isLocked && <Lock className="mr-[2px] size-4 shrink-0" />}
          {getViewIconUrl(view.type) ? (
            <Image
              className={cn('mr-[6px] shrink-0', {
                '[filter:brightness(0)_saturate(100%)_invert(27%)_sepia(98%)_saturate(7495%)_hue-rotate(230deg)_brightness(97%)_contrast(103%)]':
                  isActive,
              })}
              width={13}
              height={13}
              src={getViewIconUrl(view.type)}
              alt={view.type}
            />
          ) : (
            <ViewIcon className="mr-[6px] size-4 shrink-0" />
          )}
        </Fragment>
      )}
      <div className="flex flex-1 items-center justify-center overflow-hidden">
        <div
          className={cn(
            'truncate text-[13px] font-normal leading-5 text-[#373946]',
            isActive && 'text-primary-foreground'
          )}
        >
          {view.name}
        </div>
      </div>
      {isPin && <Star className="ml-1 size-4 shrink-0 fill-yellow-400 text-yellow-400" />}
      {isEditing && (
        <Input
          type="text"
          placeholder="name"
          defaultValue={view.name}
          className="absolute left-0 top-0 size-full py-0 text-xs focus-visible:ring-transparent focus-visible:ring-offset-0"
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus
          onBlur={(e) => {
            if (e.target.value && e.target.value !== view.name) {
              view.updateName(e.target.value);
            }
            setIsEditing(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              if (e.currentTarget.value && e.currentTarget.value !== view.name) {
                view.updateName(e.currentTarget.value);
              }
              setIsEditing(false);
            }
            e.stopPropagation();
          }}
        />
      )}
    </div>
  );

  return (
    <div
      ref={viewItemRef}
      role="button"
      tabIndex={0}
      className={cn(
        'group relative flex h-[40px] max-w-52 items-center rounded-md py-1 text-sm rounded-bl-none rounded-br-none',
        {
          'hover:bg-[#DCE3EF]': !isActive,
        }
      )}
      onDoubleClick={() => {
        permission['view|update'] && setIsEditing(true);
      }}
      onKeyDown={(e) => {
        if (isEditing) {
          return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          navigateHandler();
        }
      }}
      onClick={() => {
        if (isEditing) {
          return;
        }
        navigateHandler();
      }}
      onContextMenu={() => showViewMenu && setOpen(true)}
    >
      <Popover open={open} onOpenChange={setOpen}>
        <Button
          variant="ghost"
          size="xs"
          className={cn(
            'relative m-0 flex h-[40px] w-full rounded-sm p-0 px-4 rounded-bl-none hover:bg-transparent rounded-br-none',
            {
              '!bg-white pr-2 z-30': isActive,
            }
          )}
        >
          {isActive && showViewMenu ? (
            <>
              <PopoverTrigger asChild>{commonPart}</PopoverTrigger>
              <Button variant="ghost" size="xs" className="shrink-0" onClick={() => setOpen(true)}>
                <Image
                  src="https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/ellipsis-vertical.svg"
                  alt="ellipsis-vertical"
                  width={2}
                  height={12}
                />
              </Button>
            </>
          ) : (
            <>
              <PopoverAnchor asChild>{commonPart}</PopoverAnchor>
            </>
          )}

          <Image
            src="https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/tab-radius.svg"
            alt="tab-radius-left"
            className={cn(
              'absolute -left-[7px] bottom-0 z-20 size-2 -scale-x-100 opacity-0 transition-opacity duration-200',
              {
                'opacity-100': isActive,
                'group-hover:opacity-100 group-hover:[filter:brightness(0)_saturate(100%)_invert(90%)_sepia(5%)_saturate(200%)_hue-rotate(180deg)_brightness(100%)_contrast(100%)]':
                  !isActive,
              }
            )}
            width={8}
            height={8}
          />

          <Image
            src="https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/tab-radius.svg"
            alt="tab-radius-right"
            className={cn(
              'absolute -right-[7px] bottom-0 z-20 size-2 opacity-0 transition-opacity duration-200',
              {
                'opacity-100': isActive,
                'group-hover:opacity-100 group-hover:[filter:brightness(0)_saturate(100%)_invert(90%)_sepia(5%)_saturate(200%)_hue-rotate(180deg)_brightness(100%)_contrast(100%)]':
                  !isActive,
                hidden: isLast,
              }
            )}
            width={8}
            height={8}
          />
        </Button>
        {/* {!isActive && <div className="inline-block h-4 w-px bg-[#D9D9D9]"></div>} */}

        {open && (
          <PopoverContent className="w-auto p-[6px]">
            {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events,jsx-a11y/no-static-element-interactions */}
            <div
              className="flex min-w-[130px] flex-col gap-1"
              onClick={(ev) => ev.stopPropagation()}
            >
              {permission['view|update'] && (
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setIsEditing(true);
                  }}
                  className="flex justify-start text-[13px]"
                >
                  <Pencil className="size-[13px] shrink-0" />
                  {t('view.action.rename')}
                </Button>
              )}
              {view.type === 'grid' && permission['table|export'] && (
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    trigger?.();
                  }}
                  className="flex justify-start text-[13px]"
                >
                  <Export className="size-[13px] shrink-0" />

                  {t('import.menu.downAsCsv')}
                </Button>
              )}
              {permission['view|create'] && (
                <>
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={async () => {
                      await duplicateView();
                      setOpen(false);
                    }}
                    className="flex justify-start text-[13px]"
                  >
                    <Copy className="size-[13px]" />
                    {t('view.action.duplicate')}
                  </Button>
                </>
              )}
              {permission['view|update'] && (
                <>
                  <Button
                    size="xs"
                    variant="ghost"
                    className="flex justify-start text-[13px]"
                    onClick={(e) => {
                      e.preventDefault();
                      view.updateLocked(!view.isLocked);
                    }}
                  >
                    {view.isLocked ? (
                      <Unlock className="size-[13px] shrink-0" />
                    ) : (
                      <Lock className="size-[13px] shrink-0" />
                    )}
                    {view.isLocked ? t('view.action.unlock') : t('view.action.lock')}
                  </Button>
                </>
              )}
              <PinViewItem viewId={view.id} />
              {permission['view|delete'] && (
                <>
                  <Separator className="my-0.5" />
                  <Button
                    size="xs"
                    disabled={!removable}
                    variant="ghost"
                    className="my-1 flex justify-start text-[13px] text-red-500"
                    onClick={(e) => {
                      e.preventDefault();
                      deleteView();
                    }}
                  >
                    <Trash2 className="size-[13px] shrink-0" />
                    {t('view.action.delete')}
                  </Button>
                </>
              )}
            </div>
          </PopoverContent>
        )}
      </Popover>
      <iframe ref={iframeRef} title="This for export csv download" style={{ display: 'none' }} />
    </div>
  );
};
