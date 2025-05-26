import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { PrismaService } from '@teable/db-main-prisma';
import type { Request } from 'express';
import jwt from 'jsonwebtoken';
import { ClsService } from 'nestjs-cls';
import { Strategy } from 'passport-custom';
import type { IClsStore } from '../../../types/cls';
import { pickUserMe } from '../utils';

@Injectable()
export class GaotuInternalStrategy extends PassportStrategy(Strategy, 'gaotu-internal') {
  private readonly logger = new Logger(GaotuInternalStrategy.name);
  constructor(
    private readonly prismaService: PrismaService,
    private readonly cls: ClsService<IClsStore>
  ) {
    super();
  }
  authenticate(req: Request) {
    const tokenEncode = req.headers?.['gaotu-internal-authorization'] as string | undefined;
    this.logger.log('tokenEncode:' + tokenEncode);
    if (!tokenEncode) {
      this.logger.log('tokenEncode is undefined');
      return this.fail(null, 401);
    }
    this.validate(req)
      .then((user) => {
        if (!user) return this.fail('Internal token 校验失败', 401);
        this.success(user);
      })
      .catch((err) => {
        this.logger.log('Internal token validate fail:' + err);
        this.fail(err, 401);
      });
  }

  async validate(req: Request) {
    // 只允许本地开发环境
    const hostName = req.headers['host'] as string | undefined;
    if (!hostName || !hostName.includes('localhost')) {
      throw new UnauthorizedException('Not internal request');
    }
    // 通过 gaotu-internal-authorization 头部传递 token
    const tokenEncode = req.headers['gaotu-internal-authorization'] as string | undefined;
    if (!tokenEncode) {
      this.logger.log('tokenEncode is undefined');
      return false;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tokenDecode = jwt.verify(
      tokenEncode,
      process.env.BACKEND_JWT_SECRET as string
    ) as jwt.JwtPayload;
    if (!tokenDecode) {
      this.logger.log('tokenEncode decode fail');
      return false;
    }
    if (tokenDecode.exp && tokenDecode.exp < Date.now() / 1000) {
      // throw new UnauthorizedException('Internal token expired');
      this.logger.log('Internal token expired');
      return false;
    }
    const user = await this.prismaService.user.findUnique({
      where: { email: tokenDecode.name.toLowerCase() + '@gaotu.cn' },
    });
    if (!user) {
      this.logger.log('User not found');
      // throw new UnauthorizedException('User not found');
      return false;
    }
    this.cls.set('user.id', user.id);
    this.cls.set('user.name', user.name);
    this.cls.set('user.email', user.email);
    this.cls.set('user.isAdmin', user.isAdmin);
    return pickUserMe(user);
  }
}
