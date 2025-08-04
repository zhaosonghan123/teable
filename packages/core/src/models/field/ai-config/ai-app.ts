import { z } from 'zod';
import { FieldAIActionType, commonFieldAIConfig } from './text';

export const aiAppConfigSchema = commonFieldAIConfig.extend({
  type: z.literal(FieldAIActionType.AIApp),
  aiAppId: z.string(),
  appInputConfig: z.record(z.string()),
  appOutputConfig: z.array(z.string()),
});

export type IAIAppConfig = z.infer<typeof aiAppConfigSchema>;
