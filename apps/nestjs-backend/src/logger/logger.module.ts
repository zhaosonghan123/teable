import type { DynamicModule } from '@nestjs/common';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { context, trace } from '@opentelemetry/api';
import { ClsService } from 'nestjs-cls';
import { LoggerModule as BaseLoggerModule } from 'nestjs-pino';
import type { ILoggerConfig } from '../configs/logger.config';
import { X_REQUEST_ID } from '../const';

@Module({})
export class LoggerModule {
  static register(): DynamicModule {
    return BaseLoggerModule.forRootAsync({
      inject: [ClsService, ConfigService],
      useFactory: (cls: ClsService, config: ConfigService) => {
        const { level } = config.getOrThrow<ILoggerConfig>('logger');

        return {
          pinoHttp: {
            serializers: {
              req(req) {
                // 保留请求体信息，但过滤敏感的headers
                const sensitiveHeaders = ['authorization', 'cookie', 'x-api-key', 'x-auth-token'];
                const filteredHeaders = { ...req.headers };

                // 过滤敏感headers
                sensitiveHeaders.forEach((header) => {
                  if (filteredHeaders[header]) {
                    filteredHeaders[header] = '[REDACTED]';
                  }
                });

                // 处理请求体，限制长度避免日志过大
                const body = req.raw?.body;
                const maxBodyLogSize = 1024; // 1KB 限制
                let logBody;

                if (body) {
                  const bodyStr = typeof body === 'string' ? body : JSON.stringify(body);
                  if (bodyStr.length > maxBodyLogSize) {
                    logBody = '[BODY_TOO_LARGE]';
                  } else {
                    logBody = body;
                  }
                } else {
                  logBody = body;
                }

                return {
                  id: req.id,
                  method: req.method,
                  url: req.url,
                  query: req.query,
                  params: req.params,
                  body: logBody,
                  headers: filteredHeaders,
                  remoteAddress: req.remoteAddress,
                  remotePort: req.remotePort,
                };
              },
              res(res) {
                delete res.headers;
                return res;
              },
            },
            name: 'teable',
            level: level,
            autoLogging: process.env.NODE_ENV === 'production',
            genReqId: (req, res) => {
              const existingID = req.id ?? req.headers[X_REQUEST_ID];
              if (existingID) return existingID;
              const id = cls.getId();
              res.setHeader(X_REQUEST_ID, id);
              return id;
            },
            transport:
              process.env.NODE_ENV !== 'production'
                ? { target: 'pino-pretty' }
                : {
                    targets: [
                      {
                        target: 'pino/file',
                        options: {
                          destination: '../../app/log/app.log', // stdout - PM2 会捕获并写入 out_file
                          mkdir: true,
                        },
                        level: 'info', // info 及以下级别的日志
                      },
                      {
                        target: 'pino/file',
                        options: {
                          destination: '../../app/log/error.log', // stderr - PM2 会捕获并写入 error_file
                          mkdir: true,
                        },
                        level: 'error', // error 及以上级别的日志
                      },
                    ],
                  },
            formatters: {
              log(object) {
                const span = trace.getSpan(context.active());
                if (!span) return { ...object };
                const { traceId, spanId } = span.spanContext();
                return { ...object, spanId, traceId };
              },
            },
          },
        };
      },
    });
  }
}
