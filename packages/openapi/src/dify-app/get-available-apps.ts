import { axios } from '../axios';
import { registerRoute } from '../utils';
import { z } from '../zod';

export const GET_AVAILABLE_APPS = '/dify-app/available-apps';

export const getAvailableAppsRoSchema = z.object({
  baseId: z.string(),
});

export type GetAvailableAppsRo = z.infer<typeof getAvailableAppsRoSchema>;

export const difyAppVariableVoScheme = z.object({
  label: z.string(),
  max_length: z.number().optional(),
  required: z.boolean(),
  type: z.string(),
  variable: z.string(),
  options: z.array(z.string()).optional(),
});

export const difyAppVoScheme = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  icon: z.string(),
  icon_background: z.string().nullable(),
  max_active_requests: z.any().nullable(),
  mode: z.string(),
  icon_type: z.string(),
  icon_url: z.string().nullable(),
  use_icon_as_answer_icon: z.boolean(),
  created_by: z.string(),
  created_at: z.number(),
  updated_by: z.string(),
  updated_at: z.number(),
  created_by_name: z.string(),
  updated_by_name: z.string(),
  space_id: z.string(),
  space_name: z.string(),
  shared_at: z.any().nullable(),
  shared_by: z.any().nullable(),
  shared_by_name: z.any().nullable(),
  published: z.number(),
  first_published_at: z.number().nullable(),
  first_published_by: z.string().nullable(),
  first_published_by_name: z.string().nullable(),
  copy_permission: z.number(),
  sync_permission: z.number(),
  invite_permission: z.number(),
  export_dsl_permission: z.number(),
  delete_permission: z.number(),
  run_permission: z.number(),
  edit_permission: z.number(),
  publish_permission: z.number(),
  variables: z.array(difyAppVariableVoScheme),
  api_key: z.string(),
  isEnterprise: z.boolean(),
  spaceName: z.string(),
});

export type IDifyAppVo = z.infer<typeof difyAppVoScheme>;

export const getAvailableAppsVoSchema = z.object({
  data: z.array(difyAppVoScheme),
});

export const GetDifyAppListRoute = registerRoute({
  method: 'get',
  path: GET_AVAILABLE_APPS,
  summary: 'Get available dify app list',
  description: 'Get all available dify apps by baseId',
  request: {
    query: getAvailableAppsRoSchema,
  },
  responses: {
    200: {
      description: 'Returns a list of tables.',
      content: {
        'application/json': {
          schema: getAvailableAppsVoSchema,
        },
      },
    },
  },
  tags: ['dify-app'],
});

export type GetAvailableAppsVo = z.infer<typeof getAvailableAppsVoSchema>;

export const getAvailableApps = async (params: GetAvailableAppsRo) => {
  return axios.get<GetAvailableAppsVo>(GET_AVAILABLE_APPS, { params });
};
