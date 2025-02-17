import type { IUser } from '@teable/sdk';
import { axios } from './axios';

export async function getUserMe(cookie?: string, gaotuCasAuthorization?: string) {
  return await axios
    .get<IUser>(`/auth/user/me`, {
      headers: { cookie, 'gaotu-cas-authorization': gaotuCasAuthorization },
    })
    .then(({ data }) => data);
}
