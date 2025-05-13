import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { ClsService } from 'nestjs-cls';
import { Strategy } from 'passport-custom';
import { UserService } from '../../user/user.service';
import { pickUserMe } from '../utils';

@Injectable()
export class CasStrategy extends PassportStrategy(Strategy, 'cas') {
  constructor(
    private readonly userService: UserService,
    private readonly cls: ClsService
  ) {
    super();
  }

  authenticate(req: Request) {
    const casHeader = req.headers['gaotu-cas-authorization'];
    if (!casHeader) {
      return this.fail(null, 401);
    }
    this.validate(req)
      .then((user) => {
        if (!user) return this.fail('CAS 校验失败', 401);
        this.success(user);
      })
      .catch((err) => {
        this.fail(err, 401);
      });
  }

  async validate(req: Request) {
    const casHeader = req.headers['gaotu-cas-authorization'];
    let casData: { email?: string; name?: string };
    try {
      casData = JSON.parse(decodeURIComponent(casHeader as string));
    } catch (e) {
      return false;
    }
    const email = casData?.name ? `${casData?.name?.toLowerCase()}@gaotu.cn` : casData?.email;
    if (!email) {
      return false;
    }
    const user = await this.userService.getUserByEmail(email);
    if (!user || user.deactivatedTime || user.isSystem) {
      return false;
    }
    this.cls.set('user.id', user.id);
    this.cls.set('user.name', user.name);
    this.cls.set('user.email', user.email);
    this.cls.set('user.isAdmin', user.isAdmin);
    return pickUserMe(user);
  }
}
