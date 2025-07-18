import { axios } from '../axios';
import { registerRoute } from '../utils';
import { z } from '../zod';

export const RUN_DIFY_APP = '/api/dify-app/run';

export const runDifyAppRoSchema = z.object({
  appId: z.string(),
  inputs: z.record(z.string()),
  context: z.record(z.string()).nullable(),
});

export type RunDifyAppRo = z.infer<typeof runDifyAppRoSchema>;

export const runDifyAppDataSchema = z.object({
  id: z.string(),
  workflow_id: z.string(),
  status: z.string(),
  outputs: z.string(),
  error: z.string().nullable(),
  elapsed_time: z.number(),
  total_tokens: z.number(),
  total_steps: z.number(),
  created_at: z.number(),
  finished_at: z.number(),
});

export type RunDifyAppDataVo = z.infer<typeof runDifyAppDataSchema>;

export const runDifyAppVoSchema = z.object({
  code: z.number(),
  message: z.string(),
  status: z.string(),
  data: runDifyAppDataSchema,
});

export type RunDifyAppVo = z.infer<typeof runDifyAppVoSchema>;

export const RunDifyAppRoute = registerRoute({
  method: 'post',
  path: RUN_DIFY_APP,
  summary: 'Run a dify app',
  request: {
    body: {
      content: {
        'application/json': {
          schema: runDifyAppRoSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Returns the execution result of the dify app.',
      content: {
        'application/json': {
          schema: runDifyAppVoSchema,
        },
      },
    },
  },
  tags: ['dify-app'],
});

export const runDifyApp = async (data: RunDifyAppRo) => {
  return axios.post<RunDifyAppVo>(RUN_DIFY_APP, data);
};
