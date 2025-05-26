import type { QueryKey } from '@tanstack/react-query';
import type { Action, IRole } from '@teable/core';
import type { IGetSpaceVo } from '@teable/openapi';
import { CollaboratorType, getSpaceCollaboratorList, PrincipalType } from '@teable/openapi';
import { ReactQueryKeys } from '@teable/sdk';
import { UniversalCollaboratorContent } from '../components/UniversalCollaboratorContent';
import { Collaborators } from './Collaborators';
import { SpaceInviteLink } from './SpaceInviteLink';

const SpaceInviteLinkAdapter = ({ resourceId, role }: { resourceId: string; role: IRole }) => (
  <SpaceInviteLink spaceId={resourceId} role={role} />
);

const SpaceCollaboratorsAdapter = ({ resourceId, role }: { resourceId: string; role: IRole }) => (
  <Collaborators spaceId={resourceId} role={role} />
);

interface ISpaceCollaboratorModal {
  space: IGetSpaceVo;
}

export const SpaceCollaboratorModal: React.FC<ISpaceCollaboratorModal> = (props) => {
  const { space } = props;
  const { id: spaceId, role, organization } = space;

  const config = {
    resourceId: spaceId,
    resourceType: CollaboratorType.Space,
    role,
    hasOrganization: !!organization,
    queryKey: ReactQueryKeys.spaceCollaboratorList(spaceId),
    queryFn: async (queryKey: QueryKey) => {
      const spaceId = queryKey[1] as string;
      const response = await getSpaceCollaboratorList(spaceId);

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
    descriptionI18nKey: 'invite.dialog.desc' as const,
    spaceTitleI18nKey: 'invite.dialog.spaceTitle' as const,
    inviteLinkPermission: 'space|invite_link' as Action,
    InviteLinkComponent: SpaceInviteLinkAdapter,
    CollaboratorsComponent: SpaceCollaboratorsAdapter,
  };

  return <UniversalCollaboratorContent config={config} />;
};
