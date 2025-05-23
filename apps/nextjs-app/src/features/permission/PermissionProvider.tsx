import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import type { FC, PropsWithChildren } from 'react';
import { createContext, useContext } from 'react';

// 菜单权限
export enum Permission {
  // C端
  AI_BASE_TEABLE_CONSUMER = 'ai_base_teable_consumer',
  AI_BASE_APPS_CONSUMER = 'ai_base_apps_consumer',
  AI_BASE_ACCESS_TOKEN_CONSUMER = 'ai_base_access_token_consumer',
  AI_BASE_SETTINGS_CONSUMER = 'ai_base_settings_consumer',
  // B端
  AI_BASE_DATASETS_BUSINESS = 'ai_base_datasets_business',
  AI_BASE_APPS_BUSINESS = 'ai_base_apps_business',
  AI_BASE_SPACE_BUSINESS = 'ai_base_space_business',
  AI_BASE_PLUGGABLE_BUSINESS = 'ai_base_pluggable_business',
}

// 用户信息类型
type UserInfo = {
  id: number;
  name: string;
  avatar: string;
  displayName: string;
  mobile: string;
  department: string;
  manager: string;
  company: string;
  title: string;
  mail: string;
  permissions: Permission[];
  hasRoles: string[];
  currentRole: {
    openRoleUid: number;
  };
};

const PermissionContext = createContext<Permission[] | undefined>(undefined);

// API 请求函数
const fetchPermissions = async (): Promise<UserInfo> => {
  //   const { data } = await axios.post<UserInfo>('/gateway-api/ac/getFlatAuth', {});
  return Promise.resolve({
    id: 1,
    name: 'test',
    avatar: 'https://p.gsxcdn.com/463886180_k4ucz5cg.jpg',
    displayName: 'test',
    mobile: '13277984806',
    department: 'test',
    manager: 'test',
    company: 'test',
    title: 'test',
    mail: 'test',
    hasRoles: [],
    currentRole: {
      openRoleUid: 0,
    },
    permissions: [
      Permission.AI_BASE_TEABLE_CONSUMER,
      Permission.AI_BASE_APPS_CONSUMER,
      Permission.AI_BASE_SETTINGS_CONSUMER,
      Permission.AI_BASE_DATASETS_BUSINESS,
      Permission.AI_BASE_APPS_BUSINESS,
      Permission.AI_BASE_SPACE_BUSINESS,
      Permission.AI_BASE_PLUGGABLE_BUSINESS,
      Permission.AI_BASE_ACCESS_TOKEN_CONSUMER,
    ],
  });
//   return data;
};

export const PermissionProvider: FC<PropsWithChildren> = ({ children }) => {
  const { data: permissions = [] } = useQuery<Permission[]>({
    queryKey: ['auth-info'],
    queryFn: async () => fetchPermissions().then((data) => data.permissions),
  });

  return <PermissionContext.Provider value={permissions}>{children}</PermissionContext.Provider>;
};

export const usePermissions = (): Permission[] => {
  const context = useContext(PermissionContext);
  if (context === undefined) {
    throw new Error('usePermissions must be used within a PermissionProvider');
  }
  return context;
};
