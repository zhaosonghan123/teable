import { Share2, Plus } from '@teable/icons';
import type { GalleryView } from '@teable/sdk';
import {
  Sort,
  ViewFilter,
  VisibleFields,
  useTablePermission,
  CreateRecordModal,
} from '@teable/sdk';
import { useView } from '@teable/sdk/hooks/use-view';
import { Button, Label, Switch, cn } from '@teable/ui-lib/shadcn';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import { GUIDE_VIEW_FILTERING, GUIDE_VIEW_SORTING } from '@/components/Guide';
import { tableConfig } from '@/features/i18n/table.config';
import { useToolbarChange } from '../../hooks/useToolbarChange';
import { ToolBarButton } from '../ToolBarButton';
import { CoverFieldSelect } from './CoverFieldSelect';

export const GalleryViewOperators: React.FC<{ disabled?: boolean }> = (props) => {
  const { disabled } = props;
  const view = useView() as GalleryView | undefined;
  const permission = useTablePermission();
  const { t } = useTranslation(tableConfig.i18nNamespaces);
  const { onFilterChange, onSortChange } = useToolbarChange();

  const { coverFieldId, isCoverFit, isFieldNameHidden } = view?.options ?? {};

  const onCoverFieldChange = (fieldId: string | null) => {
    view?.updateOption({ coverFieldId: fieldId });
  };

  const onCoverFitChange = (checked: boolean) => {
    view?.updateOption({ isCoverFit: checked });
  };

  const onFieldNameHiddenChange = (checked: boolean) => {
    view?.updateOption({ isFieldNameHidden: checked });
  };

  if (!view) return null;

  return (
    <div className="flex items-center gap-2">
      <CreateRecordModal>
        <Button
          size={'xs'}
          variant={'outline'}
          className="border-none px-1 text-[13px] text-[#2266FF] shadow-none hover:text-[#2266FF]"
          disabled={!permission['record|create']}
        >
          <div className="flex size-[14px] items-center justify-center rounded-full bg-[#2266FF]">
            <Plus className="size-[12px] text-white" />
          </div>
          添加记录
        </Button>
      </CreateRecordModal>
      <div className="h-4 w-px shrink-0 bg-slate-200" />
      <VisibleFields
        footer={
          <>
            <CoverFieldSelect
              fieldId={coverFieldId}
              isCoverFit={isCoverFit}
              onSelectChange={onCoverFieldChange}
              onCheckedChange={onCoverFitChange}
              className="border-t"
            />
            <div className="flex items-center justify-between border-t p-2">
              <Label htmlFor="is-field-name-hidden" className="text-sm font-normal">
                {t('table:kanban.toolbar.hideFieldName')}
              </Label>
              <Switch
                id="is-field-name-hidden"
                className="h-4 w-7"
                classNameThumb="size-3 data-[state=checked]:translate-x-3"
                checked={isFieldNameHidden}
                onCheckedChange={onFieldNameHiddenChange}
              />
            </div>
          </>
        }
      >
        {(_text, _isActive) => (
          <ToolBarButton
            disabled={disabled}
            isActive={false}
            text={t('table:kanban.toolbar.customizeCards')}
            textClassName="@2xl/toolbar:inline text-[13px]"
          >
            <Image
              src="https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/setting.svg"
              alt="eye-off"
              width={14}
              height={14}
            />
          </ToolBarButton>
        )}
      </VisibleFields>
      <ViewFilter
        filters={view?.filter || null}
        onChange={onFilterChange}
        contentHeader={
          view.enableShare && (
            <div className="flex max-w-full items-center justify-start rounded-t bg-accent px-4 py-2 text-[11px]">
              <Share2 className="mr-4 size-4 shrink-0" />
              <span className="text-muted-foreground">{t('table:toolbar.viewFilterInShare')}</span>
            </div>
          )
        }
      >
        {(text, isActive) => (
          <ToolBarButton
            disabled={disabled}
            isActive={isActive}
            text={text}
            className={cn(
              GUIDE_VIEW_FILTERING,
              'max-w-xs',
              isActive &&
                'bg-violet-100 dark:bg-violet-600/30 hover:bg-violet-200 dark:hover:bg-violet-500/30'
            )}
            textClassName="@2xl/toolbar:inline text-[13px]"
          >
            <Image
              src="https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/filter.svg"
              alt="filter"
              width={14}
              height={14}
            />
          </ToolBarButton>
        )}
      </ViewFilter>
      <Sort sorts={view?.sort || null} onChange={onSortChange}>
        {(text: string, isActive) => (
          <ToolBarButton
            disabled={disabled}
            isActive={isActive}
            text={text}
            className={cn(
              GUIDE_VIEW_SORTING,
              'max-w-xs',
              isActive &&
                'bg-orange-100 dark:bg-orange-600/30 hover:bg-orange-200 dark:hover:bg-orange-500/30'
            )}
            textClassName="@2xl/toolbar:inline text-[13px]"
          >
            <Image
              src="https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/sort.svg"
              alt="sort"
              width={14}
              height={14}
            />
          </ToolBarButton>
        )}
      </Sort>
    </div>
  );
};
