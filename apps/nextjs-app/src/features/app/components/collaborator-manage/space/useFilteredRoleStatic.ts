import { Role, type IRole } from '@teable/core';
import { useMemo } from 'react';
import { useRoleStatic } from '../useRoleStatic';
import { getRolesWithLowerPermissions } from '../utils';

export const useFilteredRoleStatic = (role: IRole) => {
  const roleStatic = useRoleStatic();
  const spaceRoleStatic = roleStatic.filter((role) => role.role !== Role.Editor);
  return useMemo(
    () => getRolesWithLowerPermissions(role, spaceRoleStatic),
    [role, spaceRoleStatic]
  );
};
