/* eslint-disable @typescript-eslint/no-explicit-any */
import url from 'url';
import type ShareDBClass from 'sharedb';

export const authMiddleware = (shareDB: ShareDBClass) => {
  const runWithCls = async (context: ShareDBClass.middleware.QueryContext, callback: any) => {
    const cookie = context.agent.custom.cookie;
    const shareId = context.agent.custom.shareId;
    // eslint-disable-next-line sonarjs/no-duplicate-string
    const casHeader = context.agent.custom['gaotu-cas-authorization'];
    if (context.options) {
      context.options = { ...context.options, cookie, shareId, casHeader };
    } else {
      context.options = { cookie, shareId, casHeader };
    }
    callback();
  };

  shareDB.use('connect', async (context, callback) => {
    if (!context.req) {
      callback();
      return;
    }
    const cookie = context.req.headers.cookie;
    context.agent.custom.cookie = cookie;
    context.agent.custom['gaotu-cas-authorization'] =
      context.req.headers['gaotu-cas-authorization'];

    const newUrl = new url.URL(context.req.url, 'https://example.com');
    const shareId = newUrl.searchParams.get('shareId');
    context.agent.custom.shareId = shareId;
    callback();
  });

  shareDB.use('query', (context, callback) => runWithCls(context, callback));
};
