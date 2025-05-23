import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@teable/next-themes';
import { Toaster as SoonerToaster } from '@teable/ui-lib/shadcn/ui/sonner';
import { Toaster } from '@teable/ui-lib/shadcn/ui/toaster';
import { useRouter } from 'next/router';
import type { FC, PropsWithChildren } from 'react';
import { PermissionProvider } from '@/features/permission/PermissionProvider';
import type { IServerEnv } from './lib/server-env';
import { EnvContext } from './lib/server-env';

type Props = PropsWithChildren;

export const AppProviders: FC<Props & { env: IServerEnv }> = (props) => {
  const { children, env } = props;
  const { query } = useRouter();
  const theme = query.theme as string;
  const queryClient = new QueryClient();

  return (
    <ThemeProvider
      attribute="class"
      themeColor={{
        light: '#ffffff',
        dark: '#09090b',
      }}
      forcedTheme={theme}
    >
      <QueryClientProvider client={queryClient}>
        <EnvContext.Provider value={env}>
          <PermissionProvider>
            {children}
            <Toaster />
            <SoonerToaster />
          </PermissionProvider>
        </EnvContext.Provider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};
