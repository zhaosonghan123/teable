import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getDashboardList, renameDashboard } from '@teable/openapi';
import { ReactQueryKeys } from '@teable/sdk/config';
import { useBaseId, useBasePermission } from '@teable/sdk/hooks';
import {
  Button,
  cn,
  Input,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@teable/ui-lib/shadcn';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { useClickAway } from 'react-use';
import Dashboard from './assets/dashboard.svg';
import { DashboardOperation } from './DashboardOperation';
import { useTextTruncation } from './useTextTruncation';

export const DashboardList: React.FC = () => {
  const baseId = useBaseId()!;
  const router = useRouter();
  const queryClient = useQueryClient();
  const currentDashboardId = router.query.dashboardId;
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const basePermissions = useBasePermission();
  const canManage = basePermissions?.['base|update'];

  const { data: dashboardList } = useQuery({
    queryKey: ReactQueryKeys.getDashboardList(baseId),
    queryFn: ({ queryKey }) => getDashboardList(queryKey[1]).then((res) => res.data),
    enabled: !!baseId,
  });

  const { mutate: renameDashboardMutate } = useMutation({
    mutationFn: ({ dashboardId, name }: { dashboardId: string; name: string }) =>
      renameDashboard(baseId, dashboardId, name),
    onSuccess: () => {
      setIsEditing(null);
      setEditValue('');
      queryClient.invalidateQueries(ReactQueryKeys.getDashboardList(baseId));
    },
  });

  const navigateToDashboard = (dashboardId: string) => {
    router.push(`/base/${baseId}/dashboard?dashboardId=${dashboardId}`);
  };

  const handleRename = (dashboardId: string, currentName: string) => {
    setIsEditing(dashboardId);
    setEditValue(currentName);
  };

  const submitRename = (dashboardId: string, originalName: string) => {
    if (!editValue || editValue === originalName) {
      setIsEditing(null);
      setEditValue('');
      return;
    }
    renameDashboardMutate({ dashboardId, name: editValue });
  };

  useEffect(() => {
    if (isEditing) {
      setTimeout(() => inputRef.current?.focus());
    }
  }, [isEditing]);

  useClickAway(inputRef, () => {
    if (isEditing && editValue) {
      const dashboard = dashboardList?.find((d) => d.id === isEditing);
      if (dashboard) {
        submitRename(isEditing, dashboard.name);
      }
    } else {
      setIsEditing(null);
      setEditValue('');
    }
  });

  // Component for dashboard name with tooltip
  const DashboardNameWithTooltip: React.FC<{
    dashboard: { id: string; name: string };
    isActive: boolean;
    onDoubleClick: () => void;
  }> = ({ dashboard, onDoubleClick }) => {
    const { textRef, isTruncated, checkTruncation } = useTextTruncation();

    useEffect(() => {
      checkTruncation();
    }, [dashboard.name, checkTruncation]);

    const nameElement = (
      <span
        ref={textRef}
        className="grow truncate text-start font-normal"
        onDoubleClick={onDoubleClick}
      >
        {dashboard.name}
      </span>
    );

    if (isTruncated) {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>{nameElement}</TooltipTrigger>
            <TooltipContent>
              <p>{dashboard.name}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    return nameElement;
  };

  return (
    <>
      {dashboardList?.map((dashboard) => {
        const isActive = dashboard.id === currentDashboardId;
        const isCurrentlyEditing = isEditing === dashboard.id;

        return (
          <div key={dashboard.id}>
            {isCurrentlyEditing ? (
              <Input
                ref={inputRef}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    submitRename(dashboard.id, dashboard.name);
                  }
                  if (e.key === 'Escape') {
                    setIsEditing(null);
                    setEditValue('');
                  }
                }}
                className="mx-[10px] my-1 h-8 text-sm"
              />
            ) : (
              <Button
                variant="ghost"
                className={cn(
                  'group w-full justify-start rounded px-[10px] hover:bg-[#F3F3F3] text-[#1F1F1F] shrink-0',
                  {
                    '!bg-[#F0F5FF] !text-[#2266FF]': isActive,
                  }
                )}
                onClick={() => navigateToDashboard(dashboard.id)}
                onContextMenu={() => setOpen(dashboard.id)}
                onMouseEnter={() => setHoveredId(dashboard.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex w-full items-center">
                    <div
                      className={cn(
                        'flex mr-[5px] size-5 items-center justify-center text-[#7A818D] shrink-0',
                        {
                          '!text-[#2266FF]': isActive,
                        }
                      )}
                    >
                      <Dashboard />
                    </div>
                    <DashboardNameWithTooltip
                      dashboard={dashboard}
                      isActive={isActive}
                      onDoubleClick={() => {
                        if (canManage) {
                          handleRename(dashboard.id, dashboard.name);
                        }
                      }}
                    />
                    {canManage && (hoveredId === dashboard.id || open === dashboard.id) && (
                      <DashboardOperation
                        dashboard={dashboard}
                        className="size-4 shrink-0"
                        onRename={() => handleRename(dashboard.id, dashboard.name)}
                        open={open === dashboard.id}
                        setOpen={(isOpen) => setOpen(isOpen ? dashboard.id : null)}
                        isActive={isActive}
                      />
                    )}
                  </div>
                </div>
              </Button>
            )}
          </div>
        );
      })}
    </>
  );
};
