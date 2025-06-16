import { Role, type IRole } from '@teable/core';
import { useMemo } from 'react';
import { useRoleStatic } from '../useRoleStatic';
import { getRolesWithLowerPermissions } from '../utils';

export const useFilteredRoleStatic = (role: IRole) => {
  const baseRoleStatic = useRoleStatic();
  return useMemo(() => {
    const roles = getRolesWithLowerPermissions(
      role === Role.Owner ? Role.Creator : role,
      baseRoleStatic
    );
    return roles.map((role) => {
      if (role.name === '可搭建') {
        return {
          ...role,
          name: '可编辑',
        };
      }
      return role;
    });
  }, [role, baseRoleStatic]);
};
