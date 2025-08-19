import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hasPermission } from '@teable/core';
import { Search } from '@teable/icons';
import { deleteBase, updateBase } from '@teable/openapi';
import { ReactQueryKeys } from '@teable/sdk/config';
import { useBase, useBasePermission } from '@teable/sdk/hooks';
import {
  Button,
  Input,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@teable/ui-lib';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useRef, useState } from 'react';
// import { TeableLogo } from '@/components/TeableLogo';
// import { Emoji } from '@/features/app/components/emoji/Emoji';
import { BaseActionTrigger } from '../../space/component/BaseActionTrigger';
import { DatabaseTrashModal } from './DatabaseTrashModal';
// import { BaseListTrigger } from '../../space/component/BaseListTrigger';
import { QuickAction } from './QuickAction';

export const BaseSidebarHeaderLeft = () => {
  const base = useBase();
  const router = useRouter();
  const basePermission = useBasePermission();
  const [renaming, setRenaming] = useState<boolean>();
  const [baseName, setBaseName] = useState<string>(base.name);
  const inputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const { mutateAsync: updateBaseMutator } = useMutation({
    mutationFn: updateBase,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.base(base.id),
      });
    },
  });

  const { mutate: deleteBaseMutator } = useMutation({
    mutationFn: deleteBase,
    onSuccess: () => {
      router.push({
        pathname: '/consumer/bases',
      });
    },
  });

  const toggleRenameBase = async () => {
    if (baseName && baseName !== base.name) {
      await updateBaseMutator({
        baseId: base.id,
        updateBaseRo: { name: baseName },
      });
    }
    setTimeout(() => setRenaming(false), 200);
  };

  const onRename = () => {
    setRenaming(true);
    setTimeout(() => inputRef.current?.focus(), 200);
  };

  const hasUpdatePermission = hasPermission(base.role, 'base|update');
  const hasDeletePermission = hasPermission(base.role, 'base|delete');
  const hasMovePermission = hasPermission(base.role, 'space|create');
  const hasTableTrashPermission = basePermission?.['table|trash_read'];

  const showBaseAction =
    hasUpdatePermission || hasDeletePermission || hasMovePermission || hasTableTrashPermission;

  const backSpace = () => {
    router.push({
      pathname: '/consumer/bases',
    });
  };

  return (
    <div className="flex max-w-full shrink grow items-center">
      <div
        className="relative ml-2 mr-px h-6 w-3 shrink-0 cursor-pointer"
        onClick={backSpace}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            backSpace();
          }
        }}
        role="button"
        tabIndex={0}
      >
        <Image
          src={'https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/base-back.svg'}
          alt="back"
          width={7}
          height={14}
          className="absolute left-1/2 top-1/2 h-[14px] w-[7px] -translate-x-1/2 -translate-y-1/2 transition-all"
        />
      </div>
      <div className="flex shrink grow items-center justify-between gap-1 overflow-hidden p-1">
        {renaming ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              toggleRenameBase();
            }}
          >
            <Input
              ref={inputRef}
              className="h-7 flex-1 shrink"
              value={baseName}
              onChange={(e) => setBaseName(e.target.value)}
              onBlur={toggleRenameBase}
            />
          </form>
        ) : (
          <p className="shrink truncate text-sm font-medium" title={base.name}>
            {base.name}
          </p>
        )}
        <div className="flex items-center gap-1">
          <QuickAction>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button className="size-6 shrink-0 px-0" size="xs" variant="ghost">
                    <Search className="size-[14px] text-[#7A818D]" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>搜索</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </QuickAction>
          {showBaseAction && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button className="size-6 shrink-0 px-0" size="xs" variant="ghost">
                    <DatabaseTrashModal>
                      <BaseActionTrigger
                        base={base}
                        showRename={hasUpdatePermission}
                        showDuplicate={hasUpdatePermission}
                        showDelete={hasDeletePermission}
                        showExport={hasUpdatePermission}
                        showMove={hasMovePermission}
                        showTrash={hasTableTrashPermission}
                        onDelete={() => deleteBaseMutator(base.id)}
                        onRename={onRename}
                        align="start"
                      >
                        <Button
                          className="size-6 shrink-0 px-0"
                          size="xs"
                          variant="ghost"
                          title="更多操作"
                        >
                          <Image
                            src="https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/align-justify.svg"
                            alt="back"
                            width={12}
                            height={10}
                          />
                        </Button>
                      </BaseActionTrigger>
                    </DatabaseTrashModal>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>更多操作</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      </div>
      {/* <BaseListTrigger spaceId={base.spaceId} collaboratorType={base.collaboratorType}>
        <Button className="h-7 w-5 shrink-0 px-0" size="xs" variant="ghost">
          <Menu className="size-4" />
        </Button>
      </BaseListTrigger> */}
    </div>
  );
};
