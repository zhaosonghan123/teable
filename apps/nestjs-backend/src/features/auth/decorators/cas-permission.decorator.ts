import { SetMetadata } from '@nestjs/common';

export const CAS_PERMISSIONS_KEY = 'casPermissionsKey';

// eslint-disable-next-line @typescript-eslint/naming-convention
export const CasPermissions = (key: string) => SetMetadata(CAS_PERMISSIONS_KEY, key);
