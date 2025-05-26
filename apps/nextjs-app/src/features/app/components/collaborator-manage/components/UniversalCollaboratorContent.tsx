import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { QueryKey } from '@tanstack/react-query';
import type { Action, IRole } from '@teable/core';
import { hasPermission } from '@teable/core';
import type { CollaboratorType } from '@teable/openapi';
import { useSession } from '@teable/sdk';
import { Trans, useTranslation } from 'next-i18next';
import React from 'react';
import { CollaboratorAdd } from './CollaboratorAdd';

// 通用协作者数据类型
interface CollaboratorData {
  collaborators: {
    principalId: string;
    principalType: string;
  }[];
  total: number;
}

interface CollaboratorConfig {
  resourceId: string;
  resourceType: CollaboratorType;
  role: IRole;
  hasOrganization?: boolean;

  queryKey: QueryKey;
  queryFn: (queryKey: QueryKey) => Promise<CollaboratorData>;

  descriptionI18nKey: 'invite.dialog.desc' | 'invite.base.desc_one';
  spaceTitleI18nKey: 'invite.dialog.spaceTitle' | 'invite.base.baseTitle';

  inviteLinkPermission: Action;

  InviteLinkComponent?: React.ComponentType<{ resourceId: string; role: IRole }>;
  CollaboratorsComponent: React.ComponentType<{ resourceId: string; role: IRole }>;
}

interface UniversalCollaboratorContentProps {
  config: CollaboratorConfig;
}

export const UniversalCollaboratorContent: React.FC<UniversalCollaboratorContentProps> = ({
  config,
}) => {
  const {
    resourceId,
    resourceType,
    role,
    hasOrganization,
    queryKey,
    queryFn,
    descriptionI18nKey,
    spaceTitleI18nKey,
    inviteLinkPermission,
    InviteLinkComponent,
    CollaboratorsComponent,
  } = config;

  const { t } = useTranslation('common');
  const queryClient = useQueryClient();
  const { user } = useSession();

  const { data: collaborators, isLoading } = useQuery({
    queryKey,
    queryFn: ({ queryKey }) => queryFn(queryKey),
  });

  if (!collaborators || isLoading) {
    return <div>{t('actions.loading')}</div>;
  }

  return (
    <div className="overflow-y-auto">
      <div className="pb-2 text-sm text-muted-foreground">
        <Trans
          ns="common"
          i18nKey={descriptionI18nKey}
          count={collaborators.total}
          components={{ b: <b /> }}
        />
      </div>
      <div className="space-y-8">
        {hasPermission(role, inviteLinkPermission) && InviteLinkComponent && (
          <InviteLinkComponent resourceId={resourceId} role={role} />
        )}

        {(hasOrganization || user?.organization) && (
          <CollaboratorAdd
            currentRole={role}
            resourceId={resourceId}
            resourceType={resourceType}
            onConfirm={() => {
              queryClient.invalidateQueries({ queryKey });
            }}
          />
        )}

        <div className="w-full">
          <div className="mb-3 text-sm text-muted-foreground">{t(spaceTitleI18nKey)}</div>
          <CollaboratorsComponent resourceId={resourceId} role={role} />
        </div>
      </div>
    </div>
  );
};
