import { Controller, Get, Req, Res } from '@nestjs/common';
import { ApiExcludeEndpoint } from '@nestjs/swagger';
import express from 'express';
import { Public } from '../auth/decorators/public.decorator';
import { NextService } from './next.service';

@Controller('/')
export class NextController {
  constructor(private nextService: NextService) {}

  // C端重定向
  @ApiExcludeEndpoint()
  @Public()
  @Get('/consumer')
  public redirectToConsumerApplication(@Res() res: express.Response) {
    return res.redirect('/consumer/my-apps');
  }

  @ApiExcludeEndpoint()
  @Public()
  @Get([
    '/',
    'favicon.ico',
    '_next/*',
    '__nextjs*',
    'images/*',
    'screenshots/*',
    'home',
    '404/*',
    '403/?*',
    '402/?*',
    'space/?*',
    'space-management/?*',
    'teable-management/?*',
    'custom-tables/?*',
    // dify start
    'vs/*',
    'app/?*',
    'apps/?*',
    'datasets/?*',
    'datasets/create',
    'datasets/:datasetId/?*',
    'datasets/:datasetId/documents/:documentId',
    'pluggable/?*',
    'app/:appId/?*',
    'tools/?*',
    'tool-management/?*',
    'run-app/chat/:token/?*',
    'run-app/workflow/:token/?*',
    // dify end
    'auth/?*',
    'base/?*',
    'invite/?*',
    'share/?*',
    'setting/?*',
    'admin/?*',
    'oauth/?*',
    'developer/?*',
    'public/?*',
    'enterprise/?*',
    'consumer/?*',
    'datasets/?*',
  ])
  public async home(@Req() req: express.Request, @Res() res: express.Response) {
    await this.nextService.server.getRequestHandler()(req, res);
  }
}
