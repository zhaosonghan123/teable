import type { ArgumentsHost, ExceptionFilter, HttpException } from '@nestjs/common';
import {
  BadRequestException,
  Catch,
  ForbiddenException,
  Logger,
  NotFoundException,
  NotImplementedException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Sentry from '@sentry/nestjs';
import type { Request, Response } from 'express';
import type { ILoggerConfig } from '../configs/logger.config';
import { exceptionParse } from '../utils/exception-parse';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private logger = new Logger(GlobalExceptionFilter.name);

  constructor(private readonly configService: ConfigService) {}

  catch(exception: Error | HttpException, host: ArgumentsHost) {
    const { enableGlobalErrorLogging } = this.configService.getOrThrow<ILoggerConfig>('logger');

    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    if (
      enableGlobalErrorLogging ||
      !(
        exception instanceof BadRequestException ||
        exception instanceof UnauthorizedException ||
        exception instanceof ForbiddenException ||
        exception instanceof NotFoundException ||
        exception instanceof NotImplementedException
      )
    ) {
      this.logError(exception, request);
    } else {
      this.logInfo(exception, request);
    }

    const customHttpException = exceptionParse(exception);
    const status = customHttpException.getStatus();
    return response.status(status).json({
      message: customHttpException.message,
      status: status,
      code: customHttpException.code,
      data: customHttpException.data,
    });
  }

  protected logError(exception: Error, request: Request) {
    // 使用 Sentry 捕获异常
    Sentry.captureException(exception, {
      extra: {
        url: request?.url,
        message: exception.message,
      },
    });

    // 同时保留原有的日志记录
    this.logger.error(
      {
        url: request?.url,
        message: exception.message,
      },
      exception.stack
    );
  }

  protected logInfo(exception: Error, request: Request) {
    this.logger.log(
      {
        url: request?.url,
        message: exception.message,
      },
      exception.stack
    );
  }
}
