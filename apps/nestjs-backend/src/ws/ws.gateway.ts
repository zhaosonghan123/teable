import { Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import type { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit } from '@nestjs/websockets';
import { WebSocketGateway } from '@nestjs/websockets';
import * as Sentry from '@sentry/node';
import WebSocketJSONStream from '@teamwork/websocket-json-stream';
import type { Request } from 'express';
import type { Server } from 'ws';
import { ShareDbService } from '../share-db/share-db.service';

@WebSocketGateway({ path: '/socket', perMessageDeflate: true })
export class WsGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  private logger = new Logger(WsGateway.name);

  private server!: Server;

  constructor(private readonly shareDb: ShareDbService) {}

  handleDisconnect() {
    this.logger.log('ws:on:close');
  }

  handleConnection(client: unknown) {
    this.logger.log('ws:on:connection', client);
  }

  afterInit(server: Server) {
    this.logger.log('WsGateway afterInit');
    this.server = server;
    server.on('connection', async (webSocket, request: Request) => {
      try {
        this.logger.log('ws:on:connection');
        const stream = new WebSocketJSONStream(webSocket);
        this.shareDb.listen(stream, request);
      } catch (error) {
        webSocket.send(JSON.stringify({ error }));
        webSocket.close();
      }
    });
  }

  @Cron(CronExpression.EVERY_MINUTE) // 每分钟执行一次，您可以根据需要调整频率
  handleWebSocketConnectionsCron() {
    const activeConnections = this.server?.clients.size || 0;
    this.logger.log(`Current active WebSocket connections: ${activeConnections}`);
  }

  async onModuleDestroy() {
    try {
      this.logger.log('Starting graceful shutdown....');
      // 修改 ShareDB 关闭方式为回调形式
      await new Promise<void>((resolve, reject) => {
        this.shareDb.close((err) => {
          if (err) {
            reject(err);
          } else {
            resolve();
          }
        });
      });

      this.logger.log('Graceful had shutdown completed');
    } catch (err) {
      this.logger.error('dev module close error: ' + (err as Error).message, (err as Error)?.stack);
    }
  }
}
