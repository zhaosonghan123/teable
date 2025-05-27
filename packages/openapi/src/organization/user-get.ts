import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import type { RouteConfig } from '@asteasolutions/zod-to-openapi';
import { axios } from '../axios';
import { registerRoute } from '../utils';
import { z } from '../zod';

extendZodWithOpenApi(z);

export const GET_DEPARTMENT_USER = '/organization/department-user';

const getDepartmentUserRoSchemaValue = (min: number = 0, example: number = 0) => {
  const base = z.string().or(z.number()).openapi({ example: example });
  return base.transform(Number).pipe(z.number().min(min)).optional();
};

export const getDepartmentUserRoSchema = z.object({
  departmentId: z.string().optional(),
  includeChildrenDepartment: z
    .string()
    .transform((value) => value === 'true')
    .optional(),
  skip: getDepartmentUserRoSchemaValue(),
  take: getDepartmentUserRoSchemaValue(1),
  search: z.string().optional(),
});

export type IGetDepartmentUserRo = z.infer<typeof getDepartmentUserRoSchema>;

export const getDepartmentUserItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  avatar: z.string().optional(),
  departments: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        path: z.array(z.string()).optional(),
        pathName: z.array(z.string()).optional(),
      })
    )
    .optional(),
});

export type IGetDepartmentUserItem = z.infer<typeof getDepartmentUserItemSchema>;

export const getDepartmentUserVoSchema = z.object({
  users: z.array(getDepartmentUserItemSchema),
  total: z.number(),
});

export type IGetDepartmentUserVo = z.infer<typeof getDepartmentUserVoSchema>;

export const getDepartmentUsersRoute: RouteConfig = registerRoute({
  method: 'get',
  path: GET_DEPARTMENT_USER,
  request: {
    params: z.object({
      organizationId: z.string(),
    }),
    query: getDepartmentUserRoSchema,
  },
  responses: {
    200: {
      description: 'Get department users successfully',
      content: { 'application/json': { schema: getDepartmentUserVoSchema } },
    },
  },
  tags: ['organization'],
});

export const getDepartmentUsers = (ro?: IGetDepartmentUserRo) => {
  return axios.get<IGetDepartmentUserVo>(GET_DEPARTMENT_USER, {
    params: ro,
  });
};
