import { ViewType, getUniqName } from '@teable/core';
import { useViews } from '@teable/sdk';
import { useTablePermission } from '@teable/sdk/hooks';
import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Separator,
  cn,
} from '@teable/ui-lib/shadcn';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import { useCallback, useState } from 'react';
import { GUIDE_CREATE_VIEW } from '@/components/Guide';
// import { VIEW_ICON_MAP } from '../../view/constant';
import { useAddView } from '../../view/list/useAddView';
import { AddPluginView } from './AddPluginView';

export const AddView: React.FC = () => {
  const addView = useAddView();
  const views = useViews();
  const permission = useTablePermission();
  const [isOpen, setOpen] = useState(false);
  const { t } = useTranslation('table');

  const closePopover = useCallback(() => {
    setOpen(false);
  }, []);

  const viewInfoList = [
    {
      name: t('view.category.table'),
      type: ViewType.Grid,
      // Icon: VIEW_ICON_MAP[ViewType.Grid],
      Icon: 'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/sheet.svg',
    },
    {
      name: t('view.category.gallery'),
      type: ViewType.Gallery,
      // Icon: VIEW_ICON_MAP[ViewType.Gallery],
      Icon: 'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/gallery.svg',
    },
    {
      name: t('view.category.kanban'),
      type: ViewType.Kanban,
      // Icon: VIEW_ICON_MAP[ViewType.Kanban],
      Icon: 'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/kanban.svg',
    },
    {
      name: t('view.category.calendar'),
      type: ViewType.Calendar,
      // Icon: VIEW_ICON_MAP[ViewType.Calendar],
      Icon: 'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/calendar.svg',
    },
    {
      name: t('view.category.form'),
      type: ViewType.Form,
      // Icon: VIEW_ICON_MAP[ViewType.Form],
      Icon: 'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/form.svg',
    },
  ];

  const onClick = (type: ViewType, name: string) => {
    const uniqueName = getUniqName(
      name.split(' ')[0],
      views?.map((view) => view.name)
    );
    addView(type, uniqueName);
    setOpen(false);
  };

  if (!permission['view|create']) {
    return null;
  }

  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          className={cn(GUIDE_CREATE_VIEW, 'size-[26px] shrink-0 px-0 hover:bg-[#DCE3EF]')}
          size={'xs'}
          variant={'ghost'}
        >
          <Image
            src={'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/plus.svg'}
            alt="add"
            width={12}
            height={12}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="start" className="flex w-36 flex-col gap-1 p-[6px]">
        {viewInfoList.map((item) => {
          const { name, type, Icon } = item;
          return (
            <Button
              key={type}
              variant={'ghost'}
              size={'xs'}
              className="w-full justify-start text-[13px] font-normal"
              onClick={() => onClick(type, name)}
            >
              <Image
                src={Icon}
                alt={name}
                width={13}
                height={13}
                className="mr-[2px] [filter:brightness(0)_saturate(100%)_invert(41%)_sepia(7%)_saturate(1126%)_hue-rotate(185deg)_brightness(95%)_contrast(89%)]"
              />
              {name}
            </Button>
          );
        })}
        <Separator />
        <AddPluginView onClose={closePopover} />
      </PopoverContent>
    </Popover>
  );
};
