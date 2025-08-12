import { useQuery } from '@tanstack/react-query';
import { getDashboardList } from '@teable/openapi';
import { ReactQueryKeys } from '@teable/sdk/config';
import { useBaseId } from '@teable/sdk/hooks';
import { Button, cn } from '@teable/ui-lib/shadcn';
import { useRouter } from 'next/router';
import Dashboard from './assets/dashboard.svg';

export const DashboardList: React.FC = () => {
  const baseId = useBaseId()!;
  const router = useRouter();
  const currentDashboardId = router.query.dashboardId;

  const { data: dashboardList } = useQuery({
    queryKey: ReactQueryKeys.getDashboardList(baseId),
    queryFn: ({ queryKey }) => getDashboardList(queryKey[1]).then((res) => res.data),
    enabled: !!baseId,
  });

  const navigateToDashboard = (dashboardId: string) => {
    router.push(`/base/${baseId}/dashboard?dashboardId=${dashboardId}`);
  };

  return (
    <>
      {dashboardList?.map((dashboard) => {
        const isActive = dashboard.id === currentDashboardId;
        return (
          <div key={dashboard.id}>
            <Button
              variant="ghost"
              className={cn(
                'group w-full justify-start rounded px-[10px] hover:bg-[#F0F5FF] text-[#1F1F1F] hover:text-[#2266FF]',
                {
                  'bg-[#F0F5FF] text-[#2266FF]': isActive,
                }
              )}
              onClick={() => navigateToDashboard(dashboard.id)}
            >
              <div
                className={cn(
                  'flex size-5 items-center justify-center text-[#7A818D] group-hover:text-[#2266FF]',
                  {
                    'text-[#2266FF]': isActive,
                  }
                )}
              >
                <Dashboard />
              </div>
              <span className="truncate font-normal">{dashboard.name}</span>
            </Button>
          </div>
        );
      })}
    </>
  );
};
