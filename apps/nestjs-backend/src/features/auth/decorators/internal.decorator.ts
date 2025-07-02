import { SetMetadata } from '@nestjs/common';

export const INTERNAL_KEY = 'internal';

// eslint-disable-next-line @typescript-eslint/naming-convention
export const Internal = () => SetMetadata(INTERNAL_KEY, true);
