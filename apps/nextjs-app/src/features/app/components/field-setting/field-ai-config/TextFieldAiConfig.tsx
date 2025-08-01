import data from '@emoji-mart/data';
import { useQuery } from '@tanstack/react-query';
import type {
  IAiAppConfig,
  ISingleSelectFieldClassifyAIConfig,
  ITextFieldAIConfig,
  ITextFieldCustomizeAIConfig,
  ITextFieldExtractInfoAIConfig,
  ITextFieldImproveTextAIConfig,
  ITextFieldSummarizeAIConfig,
  ITextFieldTranslateAIConfig,
} from '@teable/core';
import { FieldAIActionType } from '@teable/core';
import { Edit, Export, Layers, Pencil, Translation } from '@teable/icons';
import { getAvailableApps } from '@teable/openapi';
import { useBaseId } from '@teable/sdk/hooks';
import { SelectorGroup } from '@teable/ui-lib/base';
import { Input, Textarea } from '@teable/ui-lib/shadcn';
import { init } from 'emoji-mart';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import { Fragment, useMemo } from 'react';
import { tableConfig } from '@/features/i18n/table.config';
import type { IFieldEditorRo } from '../type';
import { AttachmentSelect, FieldSelect, PromptEditorContainer } from './components';
import { FieldDifyAppConfig } from './FieldDifyAppConfig';

init({ data });
interface ITextFieldAiConfigProps {
  field: Partial<IFieldEditorRo>;
  onChange?: (partialField: Partial<IFieldEditorRo>) => void;
}

export const getDifyAppList = async () => {
  const res = await fetch('/api/dify/app/list');
  return res?.json();
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export const getGroupFromDifyAppList = (difyAppList: any[]) => {
  const spaceIdMap: Record<string, any> = {};
  for (const app of difyAppList) {
    if (spaceIdMap[app.space_id]) {
      const icon =
        app.icon_type === 'emoji' ? (
          // @ts-expect-error emoji-mart 类型定义不正确
          <em-emoji id={app.icon} size={14} />
        ) : (
          <Image src={app.icon_url || ''} width={16} height={16} alt={app.name} />
        );
      spaceIdMap[app.space_id].children.push({
        ...app,
        icon,
      });
    } else {
      const icon =
        app.icon_type === 'emoji' ? (
          // @ts-expect-error emoji-mart 类型定义不正确
          <em-emoji id={app.icon} size={14} />
        ) : (
          <Image src={app.icon_url || ''} width={16} height={16} alt={app.name} />
        );
      spaceIdMap[app.space_id] = {
        label: app.spaceName + '的应用',
        groupType: 'aiApp',
        children: [
          {
            ...app,
            icon,
          },
        ],
      };
    }
  }
  return Object.values(spaceIdMap);
};

export interface IDifyApp {
  id: string;
  name: string;
  icon_url: string;
  description: string;
  variables: {
    label: string;
    type: string;
    required: boolean;
    variable: string;
  }[];
}

export const TextFieldAiConfig = (props: ITextFieldAiConfigProps) => {
  const { field, onChange } = props;
  const { aiConfig } = field;
  const { type, aiAppId } = (aiConfig as IAiAppConfig) ?? {};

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

  const candidates = useMemo(
    () => [
      {
        label: '基础',
        groupType: 'base',
        children: [
          {
            id: FieldAIActionType.Summary,
            icon: <Layers className="size-4" />,
            name: t('table:field.aiConfig.type.summary'),
          },
          {
            id: FieldAIActionType.Translation,
            icon: <Translation className="size-4" />,
            name: t('table:field.aiConfig.type.translation'),
          },
          {
            id: FieldAIActionType.Extraction,
            icon: <Export className="size-4" />,
            name: t('table:field.aiConfig.type.extraction'),
          },
          {
            id: FieldAIActionType.Improvement,
            icon: <Edit className="size-4" />,
            name: t('table:field.aiConfig.type.improvement'),
          },
          {
            id: FieldAIActionType.Customization,
            icon: <Pencil className="size-4" />,
            name: t('table:field.aiConfig.type.customization'),
          },
        ],
      },
      ...getGroupFromDifyAppList(difyAppList),
    ],
    [t, difyAppList]
  );

  const getPlaceholder = (type: FieldAIActionType) => {
    switch (type) {
      case FieldAIActionType.Translation:
        return t('table:field.aiConfig.placeholder.translate');
      case FieldAIActionType.Improvement:
        return t('table:field.aiConfig.placeholder.improveText');
      case FieldAIActionType.Extraction:
        return t('table:field.aiConfig.placeholder.extractInfo');
      case FieldAIActionType.Summary:
        return t('table:field.aiConfig.placeholder.summarize');
      case FieldAIActionType.Customization:
        return t('table:field.aiConfig.placeholder.prompt');
      default:
        return '';
    }
  };

  const onConfigChange = (
    key:
      | keyof ITextFieldExtractInfoAIConfig
      | keyof ITextFieldSummarizeAIConfig
      | keyof ITextFieldTranslateAIConfig
      | keyof ITextFieldImproveTextAIConfig
      | keyof ITextFieldCustomizeAIConfig,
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
        return onChange?.({ aiConfig: { type: value } as ITextFieldAIConfig });
      case 'sourceFieldId':
        return onChange?.({
          aiConfig: { ...aiConfig, sourceFieldId: value as string } as ITextFieldAIConfig,
        });
      case 'targetLanguage':
        return onChange?.({
          aiConfig: { ...aiConfig, targetLanguage: value as string } as ITextFieldTranslateAIConfig,
        });
      case 'attachPrompt':
        return onChange?.({
          aiConfig: { ...aiConfig, attachPrompt: value as string } as ITextFieldImproveTextAIConfig,
        });
      case 'prompt':
        return onChange?.({
          aiConfig: { ...aiConfig, prompt: value as string } as ITextFieldCustomizeAIConfig,
        });
      case 'attachmentFieldIds':
        return onChange?.({
          aiConfig: {
            ...aiConfig,
            attachmentFieldIds: value as string[],
          } as ITextFieldCustomizeAIConfig,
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
          {type && type !== FieldAIActionType.Customization && (
            <div className="flex flex-col gap-y-2">
              <span>{t('table:field.aiConfig.label.sourceField')}</span>
              <FieldSelect
                selectedId={(aiConfig as ISingleSelectFieldClassifyAIConfig)?.sourceFieldId}
                onChange={(fieldId) => onConfigChange('sourceFieldId', fieldId)}
              />
            </div>
          )}
          {type === FieldAIActionType.Translation && (
            <div className="flex flex-col gap-y-2">
              <span>{t('table:field.aiConfig.label.targetLanguage')}</span>
              <Input
                type="text"
                className="w-full"
                placeholder={t('table:field.aiConfig.placeholder.targetLanguage')}
                value={(aiConfig as ITextFieldTranslateAIConfig)?.targetLanguage || ''}
                onChange={(e) => {
                  onConfigChange('targetLanguage', e.target.value);
                }}
              />
            </div>
          )}
          {type && type !== FieldAIActionType.Customization && (
            <div className="flex flex-col gap-y-2">
              <span>{t('table:field.aiConfig.label.attachPrompt')}</span>
              <Textarea
                placeholder={getPlaceholder(type as FieldAIActionType)}
                className="w-full"
                value={(aiConfig as ITextFieldImproveTextAIConfig)?.attachPrompt || ''}
                onChange={(e) => {
                  onConfigChange('attachPrompt', e.target.value);
                }}
              />
            </div>
          )}
          {type === FieldAIActionType.Customization && (
            <Fragment>
              <div className="flex flex-col gap-y-2">
                <PromptEditorContainer
                  value={(aiConfig as ITextFieldCustomizeAIConfig)?.prompt || ''}
                  onChange={(value) => onConfigChange('prompt', value)}
                  label={t('table:field.aiConfig.label.prompt')}
                  placeholder={t('table:field.aiConfig.placeholder.prompt')}
                />
              </div>
              <div className="flex flex-col gap-y-2">
                <span>{t('table:field.default.attachment.title')}</span>
                <AttachmentSelect
                  value={(aiConfig as ITextFieldCustomizeAIConfig)?.attachmentFieldIds || []}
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
