import { useQuery } from '@tanstack/react-query';
import type {
  IRatingFieldCustomizeAIConfig,
  IRatingFieldRatingAIConfig,
  IAiAppConfig,
} from '@teable/core';
import { FieldAIActionType } from '@teable/core';
import { Pencil, Star } from '@teable/icons';
import { getAvailableApps } from '@teable/openapi';
import { useBaseId } from '@teable/sdk/hooks';
import { SelectorGroup } from '@teable/ui-lib/base/selector/SelectorGroup';
import { Textarea } from '@teable/ui-lib/shadcn';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import { Fragment, useMemo } from 'react';
import { tableConfig } from '@/features/i18n/table.config';
import type { IFieldEditorRo } from '../type';
import { AttachmentSelect, FieldSelect, PromptEditorContainer } from './components';
import { FieldDifyAppConfig } from './FieldDifyAppConfig';

interface IRatingFieldAiConfigProps {
  field: Partial<IFieldEditorRo>;
  onChange?: (partialField: Partial<IFieldEditorRo>) => void;
}

export const RatingFieldAiConfig = (props: IRatingFieldAiConfigProps) => {
  const { field, onChange } = props;
  const aiConfig = field.aiConfig ?? {};
  const type = (aiConfig as IAiAppConfig).type;
  const isAiApp = type === FieldAIActionType.AIApp;
  const aiAppId = isAiApp ? (aiConfig as IAiAppConfig).aiAppId : undefined;

  const { t } = useTranslation(tableConfig.i18nNamespaces);
  const baseId = useBaseId() as string;
  const { data: difyAppList = [] } = useQuery({
    queryKey: ['available-apps', baseId],
    queryFn: () =>
      getAvailableApps({ baseId }).then((res) => {
        console.log('res', res);
        console.log('res.data', res.data);
        return res.data.data;
      }),
    enabled: !!baseId,
  });

  const candidates = useMemo(() => {
    return [
      {
        label: '基础',
        groupType: 'base',
        children: [
          {
            id: FieldAIActionType.Rating,
            icon: <Star className="size-4" />,
            name: t('table:field.aiConfig.type.rating'),
          },
          {
            id: FieldAIActionType.Customization,
            icon: <Pencil className="size-4" />,
            name: t('table:field.aiConfig.type.customization'),
          },
        ],
      },
      {
        label: 'AI应用',
        groupType: 'aiApp',
        // 由于本文件未定义 difyAppList 和 Image，这里暂时返回空数组，后续如需支持 AI 应用类型请参考 SingleSelectFieldAiConfig 的实现
        children:
          difyAppList?.map((app) => {
            const icon =
              app.icon_type === 'emoji' ? (
                // @ts-expect-error emoji-mart 类型定义不正确
                <em-emoji id={app.icon} size={14} />
              ) : (
                <Image src={app.icon_url || ''} width={16} height={16} alt={app.name} />
              );
            return {
              ...app,
              icon,
            };
          }) || [],
      },
    ];
  }, [difyAppList, t]);

  const onConfigChange = (
    key: keyof IRatingFieldRatingAIConfig | keyof IRatingFieldCustomizeAIConfig,
    value: unknown,
    groupType?: string
  ) => {
    switch (key) {
      case 'type':
        // 当类型改变时，重置整个配置，只保留type和groupType
        if (groupType === 'aiApp') {
          return onChange?.({
            aiConfig: {
              type: FieldAIActionType.AIApp,
              aiAppId: value as string,
              modelKey: '',
              appInputConfig: {},
              appOutputConfig: [],
            } as IAiAppConfig,
          });
        }
        return onChange?.({ aiConfig: { type: value } as IRatingFieldRatingAIConfig });
      case 'sourceFieldId':
        return onChange?.({
          aiConfig: { ...aiConfig, sourceFieldId: value as string } as IRatingFieldRatingAIConfig,
        });
      case 'attachPrompt':
        return onChange?.({
          aiConfig: {
            ...aiConfig,
            attachPrompt: value as string,
          } as IRatingFieldRatingAIConfig,
        });
      case 'prompt':
        return onChange?.({
          aiConfig: { ...aiConfig, prompt: value as string } as IRatingFieldCustomizeAIConfig,
        });
      case 'attachmentFieldIds':
        return onChange?.({
          aiConfig: {
            ...aiConfig,
            attachmentFieldIds: value as string[],
          } as IRatingFieldCustomizeAIConfig,
        });
      default:
        throw new Error(`Unsupported key: ${key}`);
    }
  };

  return (
    <Fragment>
      <div className="flex flex-col gap-y-2">
        {/* <span>{t('table:field.aiConfig.label.type')}</span> */}
        <SelectorGroup
          className="w-full"
          placeholder={t('table:field.aiConfig.placeholder.type')}
          selectedId={type === FieldAIActionType.AIApp ? aiAppId : type}
          onChange={(id, groupType) => {
            onConfigChange('type', id, groupType);
          }}
          candidates={candidates}
        />
      </div>
      {type && type === FieldAIActionType.AIApp && (
        <FieldDifyAppConfig field={field} onChange={onChange} difyAppList={difyAppList} />
      )}
      {type && type !== FieldAIActionType.AIApp && (
        <>
          {type !== FieldAIActionType.Customization && (
            <Fragment>
              <div className="flex flex-col gap-y-2">
                <span>{t('table:field.aiConfig.label.sourceField')}</span>
                <FieldSelect
                  selectedId={(aiConfig as IRatingFieldRatingAIConfig)?.sourceFieldId}
                  onChange={(fieldId) => onConfigChange('sourceFieldId', fieldId)}
                />
              </div>
              <div className="flex flex-col gap-y-2">
                <span>{t('table:field.aiConfig.label.attachPrompt')}</span>
                <Textarea
                  placeholder={t('table:field.aiConfig.placeholder.attachPromptForRating')}
                  className="w-full"
                  value={(aiConfig as IRatingFieldRatingAIConfig)?.attachPrompt || ''}
                  onChange={(e) => {
                    onConfigChange('attachPrompt', e.target.value);
                  }}
                />
              </div>
            </Fragment>
          )}
          {type === FieldAIActionType.Customization && (
            <Fragment>
              <div className="flex flex-col gap-y-2">
                <PromptEditorContainer
                  value={(aiConfig as IRatingFieldCustomizeAIConfig)?.prompt || ''}
                  onChange={(value) => onConfigChange('prompt', value)}
                  label={t('table:field.aiConfig.label.prompt')}
                  placeholder={t('table:field.aiConfig.placeholder.prompt')}
                />
              </div>
              <div className="flex flex-col gap-y-2">
                <span>{t('table:field.default.attachment.title')}</span>
                <AttachmentSelect
                  value={(aiConfig as IRatingFieldCustomizeAIConfig)?.attachmentFieldIds || []}
                  onChange={(value) => onConfigChange('attachmentFieldIds', value)}
                />
              </div>
            </Fragment>
          )}
        </>
      )}
    </Fragment>
  );
};
