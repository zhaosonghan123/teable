import type { IGetSpaceVo } from '@teable/openapi';
import { useTranslation } from 'next-i18next';
import { CollaboratorModalTrigger } from '../components/CollaboratorModalTrigger';
import { SpaceCollaboratorModal } from './SpaceCollaboratorModal';

interface ISpaceCollaboratorModalTrigger {
  space: IGetSpaceVo;
}

export const SpaceCollaboratorModalTrigger: React.FC<
  React.PropsWithChildren<ISpaceCollaboratorModalTrigger>
> = (props) => {
  const { children, space } = props;
  const { t } = useTranslation('common');

  return (
    <CollaboratorModalTrigger
      trigger={children}
      title={t('invite.dialog.title', { spaceName: space.name })}
    >
      <SpaceCollaboratorModal space={space} />
    </CollaboratorModalTrigger>
  );
};
