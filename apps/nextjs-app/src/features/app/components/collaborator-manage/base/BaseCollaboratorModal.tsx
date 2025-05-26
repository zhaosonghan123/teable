import type { IRole } from '@teable/core';
import { useTranslation } from 'next-i18next';
import { CollaboratorModalTrigger } from '../components/CollaboratorModalTrigger';
import { BaseCollaboratorContent } from './BaseCollaboratorContent';

export const BaseCollaboratorModalTrigger = (props: {
  base: {
    id: string;
    name: string;
    role: IRole;
  };
  children: React.ReactNode;
}) => {
  const { children, base } = props;
  const { t } = useTranslation('common');

  return (
    <CollaboratorModalTrigger
      trigger={children}
      title={t('invite.base.title', { baseName: base.name })}
    >
      <BaseCollaboratorContent baseId={base.id} role={base.role} />
    </CollaboratorModalTrigger>
  );
};
