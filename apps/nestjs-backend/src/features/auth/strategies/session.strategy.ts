import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { ClsService } from 'nestjs-cls';
import type { authConfig } from '../../../configs/auth.config';
import { AuthConfig } from '../../../configs/auth.config';
import type { IClsStore } from '../../../types/cls';
import { UserService } from '../../user/user.service';
import { pickUserMe } from '../utils';
import { PassportSessionStrategy } from './session.passport';
import type { IPayloadUser } from './types';

@Injectable()
export class SessionStrategy extends PassportStrategy(PassportSessionStrategy) {
  private readonly logger = new Logger(SessionStrategy.name);
  constructor(
    @AuthConfig() readonly config: ConfigType<typeof authConfig>,
    private readonly userService: UserService,
    private readonly cls: ClsService<IClsStore>
  ) {
    super();
  }

  async validate(payload: IPayloadUser, req: Request) {
    const casHeader = req.headers['gaotu-cas-authorization'] as string | undefined;
    if (!casHeader && req.hostname !== 'localhost') {
      this.logger.log('没有走网关的接口：', req.url);
      this.logger.log('没有走网关的接口：', req.hostname);
      return this.fail('cas 校验失败', 401);
    }
    if (!casHeader && req.url.includes('/auth/user/me')) {
      return this.fail('cas 校验失败', 401);
    }
    const user = await this.userService.getUserById(payload.id);
    if (!user) {
      throw new UnauthorizedException();
    }
    if (user.deactivatedTime) {
      throw new UnauthorizedException('Your account has been deactivated by the administrator');
    }

    if (user.isSystem) {
      throw new UnauthorizedException('User is system user');
    }

    this.cls.set('user.id', user.id);
    this.cls.set('user.name', user.name);
    this.cls.set('user.email', user.email);
    this.cls.set('user.isAdmin', user.isAdmin);
    return pickUserMe(user);
  }
}
