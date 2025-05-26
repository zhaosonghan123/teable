import type { QueryKey } from '@tanstack/react-query';
import type { IRole } from '@teable/core';
import { CollaboratorType, getBaseCollaboratorList, PrincipalType } from '@teable/openapi';
import { ReactQueryKeys } from '@teable/sdk';

import { UniversalCollaboratorContent } from '../components/UniversalCollaboratorContent';
import { BaseCollaborators } from './BaseCollaborators';
import { BaseInviteLink } from './BaseInviteLink';

const BaseInviteLinkAdapter = ({ resourceId, role }: { resourceId: string; role: IRole }) => (
  <BaseInviteLink baseId={resourceId} role={role} />
);

const BaseCollaboratorsAdapter = ({ resourceId, role }: { resourceId: string; role: IRole }) => (
  <BaseCollaborators baseId={resourceId} role={role} />
);

export const BaseCollaboratorContent = (props: { baseId: string; role: IRole }) => {
  const { baseId, role } = props;

  const config = {
    resourceId: baseId,
    resourceType: CollaboratorType.Base,
    role,
    queryKey: ReactQueryKeys.baseCollaboratorList(baseId, { includeSystem: true }),
    queryFn: async (queryKey: QueryKey) => {
      const baseId = queryKey[1] as string;
      const options = queryKey[2] as Parameters<typeof getBaseCollaboratorList>[1];
      const response = await getBaseCollaboratorList(baseId, options);

      // 转换数据格式为 CollaboratorData
      return {
        collaborators: response.data.collaborators.map((collaborator) => ({
          principalId:
            collaborator.type === PrincipalType.User
              ? collaborator.userId
              : collaborator.departmentId,
          principalType: collaborator.type,
        })),
        total: response.data.total,
      };
    },
    descriptionI18nKey: 'invite.base.desc_one' as const,
    spaceTitleI18nKey: 'invite.base.baseTitle' as const,
    inviteLinkPermission: 'base|invite_link' as const,
    InviteLinkComponent: BaseInviteLinkAdapter,
    CollaboratorsComponent: BaseCollaboratorsAdapter,
  };

  return <UniversalCollaboratorContent config={config} />;
};
