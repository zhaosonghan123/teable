import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Copy, Edit } from '@teable/icons';
import { deleteDashboard, duplicateDashboard } from '@teable/openapi';
import { ReactQueryKeys } from '@teable/sdk/config';
import { useBaseId, useBasePermission } from '@teable/sdk/hooks';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  useToast,
  cn,
} from '@teable/ui-lib/shadcn';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import React from 'react';
import { dashboardConfig } from '@/features/i18n/dashboard.config';
import { MenuDeleteItem } from '../../components/MenuDeleteItem';

interface IDashboardOperationProps {
  className?: string;
  dashboard: { id: string; name: string };
  onRename?: () => void;
  open?: boolean;
  setOpen?: (open: boolean) => void;
  isActive?: boolean;
}

export const DashboardOperation = (props: IDashboardOperationProps) => {
  const { dashboard, className, onRename, open, setOpen, isActive } = props;
  const baseId = useBaseId()!;
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation(dashboardConfig.i18nNamespaces);
  const basePermissions = useBasePermission();
  const canManage = basePermissions?.['base|update'];
  const { toast } = useToast();

  const { mutate: deleteDashboardMutate } = useMutation({
    mutationFn: () => deleteDashboard(baseId, dashboard.id),
    onSuccess: () => {
      setOpen?.(false);
      queryClient.invalidateQueries(ReactQueryKeys.getDashboardList(baseId));

      // 如果删除的是当前查看的dashboard，跳转到dashboard首页
      if (router.query.dashboardId === dashboard.id) {
        router.push({
          pathname: '/base/[baseId]/dashboard',
          query: { baseId },
        });
      }
    },
  });

  const { mutate: duplicateDashboardMutate } = useMutation({
    mutationFn: () =>
      duplicateDashboard(baseId, dashboard.id, {
        name: `${dashboard.name} ${t('common:noun.copy')}`,
      }),
    onSuccess: () => {
      setOpen?.(false);
      queryClient.invalidateQueries(ReactQueryKeys.getDashboardList(baseId));
      toast({
        title: t('table:table.actionTips.copySuccessful'),
      });
    },
  });

  if (!canManage) {
    return null;
  }

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div className="flex items-center gap-1" onMouseDown={(e) => e.stopPropagation()}>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="xs"
            className={cn('shrink-0 size-4 p-1 w-[18px] hover:bg-transparent', className)}
          >
            <Image
              src="https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/ellipsis-vertical.svg"
              alt="ellipsis-vertical"
              width={2}
              height={12}
              className={cn(
                isActive
                  ? '[filter:brightness(0)_saturate(100%)_invert(27%)_sepia(98%)_saturate(2618%)_hue-rotate(221deg)_brightness(98%)_contrast(101%)]'
                  : '[filter:brightness(0)_saturate(100%)_invert(13%)_sepia(7%)_saturate(1015%)_hue-rotate(314deg)_brightness(95%)_contrast(88%)]'
              )}
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="min-w-[160px]"
          onClick={(e) => e.stopPropagation()}
        >
          <DropdownMenuItem onClick={() => onRename?.()}>
            <Edit className="mr-2" />
            {t('common:actions.rename')}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => duplicateDashboardMutate()}>
            <Copy className="mr-2" />
            {t('common:actions.duplicate')}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <MenuDeleteItem onConfirm={() => deleteDashboardMutate()} />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};
