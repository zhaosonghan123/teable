import { Injectable } from '@nestjs/common';

@Injectable()
export class SessionService {
  async signout(req: Express.Request) {
    await new Promise<void>((resolve, reject) => {
      if (req.session) {
        req.session.destroy(function (err) {
          if (err) {
            reject(err);
            return;
          }
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}
