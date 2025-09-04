import { z } from '../../zod';

// eslint-disable-next-line @typescript-eslint/naming-convention
export const Role = {
  Owner: 'owner',
  Manager: 'manager', // 新增角色，目前仅dify_app使用，介于管理员和可编辑之间
  Creator: 'creator',
  Editor: 'editor',
  Commenter: 'commenter',
  Viewer: 'viewer',
} as const;

// eslint-disable-next-line @typescript-eslint/naming-convention
export const RoleLevel = ['owner', 'manager', 'creator', 'editor', 'commenter', 'viewer'];

export const roleSchema = z.nativeEnum(Role);

export type IRole = z.infer<typeof roleSchema>;
