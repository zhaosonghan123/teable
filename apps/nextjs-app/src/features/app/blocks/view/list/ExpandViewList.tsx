import { verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ChevronDown, DraggableHandle } from '@teable/icons';
import { useTablePermission, useView, useViewId } from '@teable/sdk/hooks';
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
} from '@teable/ui-lib/shadcn';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { useState } from 'react';
import { tableConfig } from '@/features/i18n/table.config';
import { VIEW_ICON_MAP } from '../constant';
import { DraggableWrapper } from './DraggableWrapper';

export const ExpandViewList = () => {
  const { t } = useTranslation(tableConfig.i18nNamespaces);
  const [open, setOpen] = useState(false);
  const [isDraggable, setIsDraggable] = useState(true);
  const router = useRouter();
  const permission = useTablePermission();
  const currentView = useView();
  const currentViewId = useViewId();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button className="shrink-0 gap-1 pl-2 pr-1 hover:bg-white" size="sm" variant="ghost">
          <span className="max-w-20 truncate text-xs">{currentView?.name || '无视图'}</span>
          <ChevronDown className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="start" className="p-1">
        <Command>
          <CommandInput
            className="h-9"
            placeholder={t('table:view.searchView')}
            onValueChange={(value) => setIsDraggable(!value)}
          />
          <CommandEmpty>{t('common:noResult')}</CommandEmpty>
          <CommandList className="p-0.5">
            <DraggableWrapper strategy={verticalListSortingStrategy}>
              {({
                view: { id, name, type },
                setNodeRef,
                attributes,
                listeners,
                style,
                isDragging,
              }) => {
                const Icon = VIEW_ICON_MAP[type];
                const isCurrentView = id === currentViewId;

                return (
                  <CommandItem
                    key={id}
                    value={name}
                    ref={setNodeRef}
                    style={{
                      ...style,
                      opacity: isDragging ? '0.6' : '1',
                    }}
                    className={isCurrentView ? 'bg-muted' : ''}
                    onSelect={() => {
                      router.push(
                        {
                          pathname: '/base/[baseId]/[tableId]/[viewId]',
                          query: {
                            baseId: router.query.baseId,
                            tableId: router.query.tableId,
                            viewId: id,
                          },
                        },
                        undefined,
                        { shallow: true }
                      );
                      setOpen(false);
                    }}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="ml-2 truncate text-sm">{name}</span>
                    <span className="grow" />
                    {isDraggable && permission['view|update'] && (
                      <div {...attributes} {...listeners} className="pr-1">
                        <DraggableHandle className="size-3 shrink-0" />
                      </div>
                    )}
                  </CommandItem>
                );
              }}
            </DraggableWrapper>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
