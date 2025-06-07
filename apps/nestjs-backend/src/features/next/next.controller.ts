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
  @Get('/consumer/workbench')
  public redirectToConsumerApplication(@Res() res: express.Response) {
    return res.redirect('/consumer/workbench/apps');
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
    // 只有访问根路径时才执行域名重定向
    if (req.path === '/') {
      const host = req.get('host');
      if (host?.includes('os.com')) {
        return res.redirect('/apps');
      } else if (host?.includes('localhost')) {
        return res.redirect('/consumer/workbench/apps');
      }
    }

    await this.nextService.server.getRequestHandler()(req, res);
  }
}
