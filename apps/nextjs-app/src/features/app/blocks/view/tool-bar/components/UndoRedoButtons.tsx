import { useTablePermission, useUndoRedo } from '@teable/sdk/hooks';
import {
  Button,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  TooltipPortal,
} from '@teable/ui-lib/shadcn';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import { useModKeyStr } from '@/features/app/utils/get-mod-key-str';

export const UndoRedoButtons = () => {
  const permission = useTablePermission();
  const { t } = useTranslation(['sdk']);

  const { undo, redo } = useUndoRedo();

  const modKeyStr = useModKeyStr();

  return (
    <span>
      <TooltipProvider>
        <Tooltip delayDuration={200}>
          <TooltipTrigger asChild>
            <Button
              className="size-6 shrink-0 p-0"
              size={'xs'}
              variant={'ghost'}
              disabled={!permission['record|update']}
              onClick={undo}
            >
              <Image
                src="https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/undo.svg"
                alt="undo"
                width={14}
                height={14}
              />
            </Button>
          </TooltipTrigger>
          <TooltipPortal>
            <TooltipContent>
              <p>
                {t('sdk:undoRedo.undo')} {modKeyStr} z
              </p>
            </TooltipContent>
          </TooltipPortal>
        </Tooltip>
      </TooltipProvider>
      <TooltipProvider>
        <Tooltip delayDuration={200}>
          <TooltipTrigger asChild>
            <Button
              className="ml-[10px] size-6 shrink-0 p-0"
              size={'xs'}
              variant={'ghost'}
              disabled={!permission['record|update']}
              onClick={redo}
            >
              <Image
                src="https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/redo.svg"
                alt="redo"
                width={14}
                height={14}
              />
            </Button>
          </TooltipTrigger>
          <TooltipPortal>
            <TooltipContent>
              <p>
                {t('sdk:undoRedo.redo')} {modKeyStr} shift z
              </p>
            </TooltipContent>
          </TooltipPortal>
        </Tooltip>
      </TooltipProvider>
    </span>
  );
};
