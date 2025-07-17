import { z } from 'zod';
import { FieldAIActionType } from './text';

export const aiAppConfigSchema = z.object({
  type: z.literal(FieldAIActionType.AIApp),
  groupType: z.string(),
  appInputConfig: z.record(z.any()).optional(),
  appOutputConfig: z.array(z.string()).optional(),
  isAutoFill: z.boolean().nullable().optional(),
  modelKey: z.string().nullable().optional(),
  aiAppId: z.string().optional(),
  attachPrompt: z.string().nullable().optional(),
});

export type IAIAppConfig = z.infer<typeof aiAppConfigSchema>;
